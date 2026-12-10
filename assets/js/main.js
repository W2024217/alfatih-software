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
