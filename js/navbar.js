/* 顶栏交互：丝滑吸顶、滑动指示器、精准平滑滚动、ScrollSpy、进度条、移动端菜单体验 */
(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        var navbar = document.getElementById('bcNavbar');
        if (!navbar) return;

        var header = document.querySelector('.site-header');
        var navList = navbar.querySelector('.navbar-nav');
        var navLinks = Array.prototype.slice.call(navbar.querySelectorAll('.navbar-nav .nav-link'));
        var anchorLinks = navLinks.filter(function (a) {
            var href = a.getAttribute('href') || '';
            return href.charAt(0) === '#' && href.length > 1;
        });
        var indicator = navbar.querySelector('.bc-nav-indicator');
        var progressBar = navbar.querySelector('.bc-nav-progress span');
        var collapseEl = document.getElementById('navbarNav');
        var backdrop = document.getElementById('bcNavBackdrop');
        var backToTop = document.getElementById('bcBackToTop');

        var isMenuOpen = false;
        var lastScrollY = window.pageYOffset || 0;
        var scrollLockUntil = 0;
        var activeLink = anchorLinks[0] || null;
        var hoveredLink = null;
        var ticking = false;

        // 收集所有页内目标区块
        var sections = [];
        anchorLinks.forEach(function (link) {
            var id = link.getAttribute('href').slice(1);
            var target = document.getElementById(id);
            if (target) {
                sections.push({ id: id, el: target, link: link });
            }
        });

        function isDesktop() {
            return window.innerWidth >= 992;
        }

        // 移动桌面端滑动胶囊指示器到指定链接
        function moveIndicator(link) {
            if (!indicator || !navList || !isDesktop()) return;
            if (!link || link.closest('.ban-player')) {
                indicator.classList.remove('is-visible');
                return;
            }
            var listRect = navList.getBoundingClientRect();
            var linkRect = link.getBoundingClientRect();
            if (!linkRect.width) return;
            var x = linkRect.left - listRect.left;
            indicator.style.width = linkRect.width + 'px';
            indicator.style.transform = 'translate3d(' + x.toFixed(1) + 'px, -50%, 0)';
            indicator.classList.add('is-visible');
        }

        function setActive(link) {
            if (!link) return;
            activeLink = link;
            navLinks.forEach(function (a) {
                var isCur = a === link;
                a.classList.toggle('active', isCur);
                a.classList.toggle('inactive', !isCur);
                if (isCur) {
                    a.setAttribute('aria-current', 'location');
                } else {
                    a.removeAttribute('aria-current');
                }
            });
            if (!hoveredLink) {
                moveIndicator(activeLink);
            }
        }

        // 关闭移动端折叠菜单
        function closeMobileMenu() {
            if (!collapseEl || !isMenuOpen) return;
            if (window.bootstrap && window.bootstrap.Collapse) {
                var inst = window.bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false });
                inst.hide();
            } else if (window.jQuery) {
                window.jQuery(collapseEl).collapse('hide');
            }
        }

        // 平滑滚动到目标区块（自动避让顶栏高度）
        function smoothScrollTo(targetEl, hash) {
            var navH = navbar.offsetHeight || 64;
            var offset = targetEl.id === 'section_1' ? 0 : Math.max(0, targetEl.getBoundingClientRect().top + window.pageYOffset - navH - 14);
            scrollLockUntil = Date.now() + 700;
            window.scrollTo({ top: offset, behavior: 'smooth' });
            if (hash && history.replaceState) {
                history.replaceState(null, '', hash);
            }
        }

        // 绑定顶栏 + 页脚锚点点击
        var allAnchorTriggers = Array.prototype.slice.call(
            document.querySelectorAll('#bcNavbar a[href^="#"], .site-footer a[href^="#"]')
        );
        allAnchorTriggers.forEach(function (a) {
            a.addEventListener('click', function (e) {
                var href = a.getAttribute('href');
                if (!href || href === '#') return;
                var target = document.getElementById(href.slice(1));
                if (!target) return;
                e.preventDefault();

                // 同步顶栏高亮
                var matched = anchorLinks.find(function (l) { return l.getAttribute('href') === href; });
                if (matched) setActive(matched);

                closeMobileMenu();
                smoothScrollTo(target, href);
            });
        });

        // 桌面端悬停跟随指示器
        navLinks.forEach(function (link) {
            link.addEventListener('mouseenter', function () {
                hoveredLink = link;
                moveIndicator(link);
            });
        });

        if (navList) {
            navList.addEventListener('mouseleave', function () {
                hoveredLink = null;
                moveIndicator(activeLink);
            });
        }

        // 同步移动端折叠菜单状态与遮罩
        if (collapseEl) {
            collapseEl.addEventListener('show.bs.collapse', function () {
                isMenuOpen = true;
                navbar.classList.add('is-menu-open');
                navbar.classList.remove('is-hidden');
                if (backdrop) backdrop.classList.add('is-open');
            });
            collapseEl.addEventListener('hide.bs.collapse', function () {
                isMenuOpen = false;
                navbar.classList.remove('is-menu-open');
                if (backdrop) backdrop.classList.remove('is-open');
            });
        }

        if (backdrop) {
            backdrop.addEventListener('click', closeMobileMenu);
        }

        function getScrollY() {
            return Math.max(
                window.scrollY || 0,
                window.pageYOffset || 0,
                document.documentElement ? document.documentElement.scrollTop || 0 : 0,
                document.body ? document.body.scrollTop || 0 : 0
            );
        }

        function scrollPageToTop() {
            if ('scrollBehavior' in document.documentElement.style) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                window.scrollTo(0, 0);
                if (document.documentElement) document.documentElement.scrollTop = 0;
                if (document.body) document.body.scrollTop = 0;
            }
        }

        if (backToTop) {
            backToTop.addEventListener('click', function () {
                scrollLockUntil = Date.now() + 700;
                scrollPageToTop();
                if (anchorLinks[0]) setActive(anchorLinks[0]);
            });
        }

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && isMenuOpen) {
                closeMobileMenu();
            }
        });

        // 滚动更新：吸顶态、阅读进度、移动端下滑隐藏、实时 ScrollSpy
        function updateOnScroll() {
            ticking = false;
            var y = getScrollY();
            var headerH = header ? header.offsetHeight : 44;

            // 1. 吸顶态与平滑 top 过渡
            var scrolled = y > Math.max(20, headerH - 6);
            navbar.classList.toggle('is-scrolled', scrolled);
            if (!scrolled) {
                var dynamicTop = Math.max(10, headerH + 6 - y);
                navbar.style.top = dynamicTop + 'px';
            } else {
                navbar.style.top = '';
            }

            // 2. 阅读进度条
            if (progressBar) {
                var docH = document.documentElement.scrollHeight - window.innerHeight;
                var ratio = docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0;
                progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
            }

            // 2.5 回到顶部按钮显隐（移动端触发阈值更低，滑动即可唤出）
            if (backToTop) {
                var showThreshold = isDesktop() ? 320 : 180;
                backToTop.classList.toggle('is-visible', y > showThreshold);
            }

            // 3. 移动端下滑自动隐藏，上滑立刻浮现（桌面端常驻）
            if (!isDesktop() && !isMenuOpen) {
                var delta = y - lastScrollY;
                if (y > 180 && delta > 10) {
                    navbar.classList.add('is-hidden');
                } else if (delta < -6 || y <= 80) {
                    navbar.classList.remove('is-hidden');
                }
            } else {
                navbar.classList.remove('is-hidden');
            }
            lastScrollY = y;

            // 4. ScrollSpy（点击平滑滚动期间短暂锁定，防止中途乱跳）
            if (Date.now() < scrollLockUntil || !sections.length) return;

            var navH = navbar.offsetHeight || 64;
            var probeY = y + navH + 60;
            var current = sections[0];

            // 按当前实际文档位置排序，兼容同一 section 内的锚点（如 #notice）
            var sorted = sections.slice().sort(function (a, b) {
                return (a.el.getBoundingClientRect().top + y) - (b.el.getBoundingClientRect().top + y);
            });

            for (var i = 0; i < sorted.length; i++) {
                var secTop = sorted[i].el.getBoundingClientRect().top + y;
                if (probeY >= secTop) {
                    current = sorted[i];
                }
            }

            // 滚到页面最底部时高亮最后一个页内区块
            if (window.innerHeight + y >= document.documentElement.scrollHeight - 24) {
                current = sorted[sorted.length - 1];
            }

            if (current && current.link !== activeLink) {
                setActive(current.link);
            }
        }

        function requestTick() {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(updateOnScroll);
            }
        }

        window.addEventListener('scroll', requestTick, { passive: true });
        document.addEventListener('scroll', requestTick, { passive: true });
        window.addEventListener('touchmove', requestTick, { passive: true });
        window.addEventListener('orientationchange', requestTick);
        window.addEventListener('pageshow', requestTick);
        window.addEventListener('resize', function () {
            if (isDesktop() && isMenuOpen) {
                closeMobileMenu();
            }
            moveIndicator(hoveredLink || activeLink);
            requestTick();
        });

        // 初始化
        if (activeLink) setActive(activeLink);
        updateOnScroll();

        // 字体加载完毕后重新对齐一次滑动指示器
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () {
                moveIndicator(hoveredLink || activeLink);
            });
        }
    });
})();
