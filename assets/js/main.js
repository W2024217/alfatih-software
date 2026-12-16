'use strict';

document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            const isHidden = mobileMenu.classList.toggle('hidden');
            mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
        });

        document.querySelectorAll('.mobile-link').forEach((link) => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Load public GitHub releases with a short local cache.
    const releasesList = document.getElementById('releasesList');
    const releasesLoading = document.getElementById('releasesLoading');
    const releasesError = document.getElementById('releasesError');
    const releasesEmpty = document.getElementById('releasesEmpty');
    const releaseCacheKey = 'alfatih.github-releases.v2';
    const releaseCacheDuration = 15 * 60 * 1000;
    const releaseApiUrl = 'https://api.github.com/repos/W2024217/alfatih-releases/releases';
    const allowedDownloadPrefix = '/W2024217/alfatih-releases/releases/download/';

    if (releasesList && releasesLoading && releasesError && releasesEmpty) {
        const createElement = (tagName, className, text) => {
            const element = document.createElement(tagName);
            if (className) element.className = className;
            if (text !== undefined) element.textContent = text;
            return element;
        };

        const formatReleaseDate = (dateValue) => {
            const date = new Date(dateValue);
            if (Number.isNaN(date.getTime())) return 'تاريخ النشر غير متاح';
            return new Intl.DateTimeFormat('ar', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            }).format(date);
        };

        const formatFileSize = (bytes) => {
            const megabytes = Number(bytes) / (1024 * 1024);
            return Number.isFinite(megabytes) ? `${megabytes.toFixed(2)} MB` : 'الحجم غير متاح';
        };

        const extractSha256 = (releaseBody) => {
            const match = String(releaseBody || '').match(/sha-?256\s*[:=]?\s*([a-f\d]{64})/i);
            return match ? match[1] : '';
        };

        const isTrustedReleaseDownloadUrl = (rawUrl) => {
            try {
                const parsedUrl = new URL(rawUrl);
                return (
                    parsedUrl.protocol === 'https:' &&
                    parsedUrl.hostname === 'github.com' &&
                    parsedUrl.pathname.startsWith(allowedDownloadPrefix)
                );
            } catch {
                return false;
            }
        };

        const createReleaseCard = (release) => {
            const card = createElement('article', 'bg-brandCard border border-slate-800 rounded-2xl p-6 flex flex-col gap-5 shadow-xl hover:border-brandAccent/60 transition-colors');
            const heading = createElement('div', 'flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3');
            const titleGroup = createElement('div', 'min-w-0');
            const title = createElement('h3', 'text-xl font-bold text-white break-words', release.name || release.tag_name || 'إصدار بدون اسم');
            const tag = createElement('p', 'mt-1 text-sm text-brandTeal font-english break-all', release.tag_name || 'بدون رقم إصدار');
            const badges = createElement('div', 'flex items-center gap-2 shrink-0');
            const date = createElement('time', 'text-xs text-slate-400');
            date.dateTime = release.published_at || '';
            date.textContent = formatReleaseDate(release.published_at);

            titleGroup.append(title, tag);
            badges.append(date);
            if (release.prerelease) {
                badges.append(createElement('span', 'text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20', 'نسخة تجريبية'));
            }
            heading.append(titleGroup, badges);

            const notes = createElement('p', 'release-notes text-sm leading-relaxed text-slate-300 rounded-xl bg-slate-900/70 border border-slate-800 p-4', release.body || 'لا توجد ملاحظات لهذا الإصدار.');
            const checksum = createElement('div', 'rounded-xl border border-teal-500/30 bg-teal-500/5 p-4');
            const checksumTitle = createElement('p', 'text-xs font-semibold text-brandTeal mb-2', 'بصمة SHA-256');
            const checksumRow = createElement('div', 'flex flex-col sm:flex-row sm:items-center gap-3');
            const checksumValue = extractSha256(release.body);
            const checksumCode = createElement('code', 'text-xs sm:text-sm text-white font-english break-all flex-1', checksumValue || 'لم تُرفق بصمة SHA-256 لهذا الإصدار');
            checksumRow.append(checksumCode);

            if (checksumValue) {
                const copyButton = createElement('button', 'shrink-0 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-teal-500/30 text-brandTeal hover:bg-teal-500/10 transition-colors text-sm font-medium', 'نسخ البصمة');
                copyButton.type = 'button';
                copyButton.addEventListener('click', async () => {
                    try {
                        await navigator.clipboard.writeText(checksumValue);
                        copyButton.textContent = 'تم النسخ';
                    } catch {
                        copyButton.textContent = 'تعذر النسخ';
                    }
                    window.setTimeout(() => { copyButton.textContent = 'نسخ البصمة'; }, 1800);
                });
                checksumRow.append(copyButton);
            }
            checksum.append(checksumTitle, checksumRow);

            const assetsHeading = createElement('h4', 'text-sm font-semibold text-white', 'ملفات الإصدار');
            const assetsList = createElement('ul', 'space-y-2');
            const assets = Array.isArray(release.assets) ? release.assets : [];

            assets.forEach((asset) => {
                const item = createElement('li', 'flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-3');
                const fileInfo = createElement('div', 'min-w-0');
                fileInfo.append(
                    createElement('p', 'text-sm font-medium text-slate-200 break-all', asset.name || 'ملف بدون اسم'),
                    createElement('p', 'text-xs text-slate-500 mt-1 font-english', formatFileSize(asset.size))
                );
                item.append(fileInfo);

                if (isTrustedReleaseDownloadUrl(asset.browser_download_url)) {
                    const safeUrl = new URL(asset.browser_download_url).href;
                    const downloadLink = createElement('a', 'inline-flex items-center justify-center gap-2 shrink-0 bg-brandAccent hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors', 'تحميل الملف');
                    downloadLink.href = safeUrl;
                    downloadLink.target = '_blank';
                    downloadLink.rel = 'noopener noreferrer';
                    item.append(downloadLink);
                } else {
                    item.append(createElement('span', 'text-xs text-slate-500', 'رابط التنزيل غير متاح أو غير موثوق'));
                }
                assetsList.append(item);
            });

            if (assets.length === 0) {
                assetsList.append(createElement('li', 'text-sm text-slate-400 rounded-xl border border-slate-800 p-4', 'لا توجد ملفات مرفقة بهذا الإصدار.'));
            }

            card.append(heading, notes, checksum, assetsHeading, assetsList);
            return card;
        };

        const showError = () => {
            releasesLoading.classList.add('hidden');
            releasesError.classList.remove('hidden');
        };

        const displayReleases = (releases) => {
            releasesLoading.classList.add('hidden');
            if (!Array.isArray(releases)) {
                showError();
                return;
            }
            if (releases.length === 0) {
                releasesEmpty.classList.remove('hidden');
                return;
            }
            const fragment = document.createDocumentFragment();
            releases.forEach((release) => fragment.append(createReleaseCard(release)));
            releasesList.replaceChildren(fragment);
        };

        const loadReleases = async () => {
            try {
                const cachedValue = localStorage.getItem(releaseCacheKey);
                if (cachedValue) {
                    const cache = JSON.parse(cachedValue);
                    if (Array.isArray(cache.releases) && Date.now() - cache.timestamp < releaseCacheDuration) {
                        displayReleases(cache.releases);
                        return;
                    }
                }
            } catch {
                try {
                    localStorage.removeItem(releaseCacheKey);
                } catch {
                    // Storage may be disabled by the browser.
                }
            }

            try {
                const response = await fetch(releaseApiUrl, {
                    headers: { Accept: 'application/vnd.github+json' }
                });
                if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
                const releases = await response.json();
                if (!Array.isArray(releases)) throw new Error('Unexpected GitHub API response');
                try {
                    localStorage.setItem(releaseCacheKey, JSON.stringify({ timestamp: Date.now(), releases }));
                } catch {
                    // Continue rendering when browser storage is unavailable or full.
                }
                displayReleases(releases);
            } catch {
                showError();
            }
        };

        loadReleases();
    }

    // Contact Form Handler
    const contactForm = document.getElementById('contactForm');
    const contactStatus = document.getElementById('contactStatus');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('formName').value.trim();
            const email = document.getElementById('formEmail').value.trim();
            const service = document.getElementById('formService').value;
            const message = document.getElementById('formMessage').value.trim();

            if (!name || !email || !message) return;

            const subject = encodeURIComponent(`طلب استشارة / مشروع: ${service} - ${name}`);
            const body = encodeURIComponent(
                `الاسم: ${name}\nالبريد الإلكتروني: ${email}\nالخدمة المطلوبة: ${service}\n\nالتفاصيل:\n${message}`
            );

            if (contactStatus) {
                contactStatus.classList.remove('hidden');
                contactStatus.textContent = 'تم تجهيز رسالتك لبريد almoalmywaddih@gmail.com. إذا لم يُفتح تطبيق البريد تلقائياً، يمكنك إرسالها مباشرة عبر البريد أو واتساب.';
            }

            window.location.href = `mailto:almoalmywaddih@gmail.com?subject=${subject}&body=${body}`;
        });
    }
});
