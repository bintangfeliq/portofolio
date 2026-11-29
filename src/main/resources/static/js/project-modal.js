let currentModalSlide = 0;
let totalModalSlides = 0;
let touchStartX = 0;
let isDraggingSlide = false;

const DB_TECHS = ['mysql', 'postgresql', 'postgres', 'sqlite', 'mongodb', 'mariadb', 'oracle', 'redis', 'firebase', 'supabase'];
const FRAMEWORK_TECHS = ['laravel', 'spring boot', 'springboot', 'spring', 'react', 'vue', 'angular', 'nextjs', 'next.js', 'bootstrap', 'tailwind', 'express', 'django', 'flutter', 'codeigniter'];
const LANG_TECHS = ['php', 'java', 'javascript', 'js', 'typescript', 'ts', 'python', 'html', 'css', 'c#', 'c++', 'kotlin', 'dart', 'go', 'ruby', 'sql'];

function getTechCategoryLabel(techName) {
    const lower = (techName || '').toLowerCase().trim();
    if (DB_TECHS.includes(lower)) return 'Database';
    if (FRAMEWORK_TECHS.includes(lower)) return 'Framework';
    if (LANG_TECHS.includes(lower)) return 'Language';
    return 'Teknologi';
}

function isVideoMediaUrl(url) {
    return /\.(mp4|webm)(\?.*)?$/i.test((url || '').trim());
}

function pauseModalVideos() {
    document.querySelectorAll('#modalSliderTrack video').forEach((video) => {
        if (!video.paused) {
            video.pause();
        }
    });
}

function updateModalSlider() {
    pauseModalVideos();
    const track = document.getElementById('modalSliderTrack');
    const dotsWrap = document.getElementById('modalSlideDots');
    if (track) track.style.transform = `translateX(-${currentModalSlide * 100}%)`;
    dotsWrap?.querySelectorAll('.modal-slide-dot').forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentModalSlide);
    });
}

function goToModalSlide(index, e) {
    e?.stopPropagation();
    if (totalModalSlides <= 1) return;
    currentModalSlide = (index + totalModalSlides) % totalModalSlides;
    updateModalSlider();
}

function nextModalSlide(e) {
    e?.stopPropagation();
    goToModalSlide(currentModalSlide + 1);
}

function prevModalSlide(e) {
    e?.stopPropagation();
    goToModalSlide(currentModalSlide - 1);
}

function openProjectModal(data) {
    const modal = document.getElementById('projectModal');
    if (!modal) return;

    const images = Array.isArray(data.images) && data.images.length > 0
        ? data.images
        : [data.image || '/images/brow.png'];
    totalModalSlides = images.length;
    currentModalSlide = 0;

    const track = document.getElementById('modalSliderTrack');
    const dotsWrap = document.getElementById('modalSlideDots');
    const prevBtn = document.getElementById('modalPrevBtn');
    const nextBtn = document.getElementById('modalNextBtn');
    const statsGrid = document.getElementById('modalStatsGrid');

    if (track) {
        track.innerHTML = '';
        images.forEach((src, idx) => {
            if (isVideoMediaUrl(src)) {
                const video = document.createElement('video');
                video.src = src;
                video.controls = true;
                video.playsInline = true;
                video.preload = 'metadata';
                video.setAttribute('aria-label', `${data.title || 'Project'} Video ${idx + 1}`);
                if (idx === 0) video.id = 'modalImg';
                track.appendChild(video);
            } else {
                const img = document.createElement('img');
                img.src = src;
                img.alt = `${data.title || 'Project'} ${idx + 1}`;
                if (idx === 0) img.id = 'modalImg';
                track.appendChild(img);
            }
        });
        track.style.transform = 'translateX(0%)';
    }

    if (dotsWrap) {
        dotsWrap.innerHTML = '';
        if (images.length > 1) {
            images.forEach((_, idx) => {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = `modal-slide-dot${idx === 0 ? ' active' : ''}`;
                dot.setAttribute('aria-label', `Slide ${idx + 1}`);
                dot.onclick = (ev) => goToModalSlide(idx, ev);
                dotsWrap.appendChild(dot);
            });
            dotsWrap.style.display = 'flex';
        } else {
            dotsWrap.style.display = 'none';
        }
    }

    const navDisplay = images.length > 1 ? 'flex' : 'none';
    if (prevBtn) prevBtn.style.display = navDisplay;
    if (nextBtn) nextBtn.style.display = navDisplay;

    const subTitleEl = document.getElementById('modalSubTitle');
    const descEl = document.getElementById('modalDesc');
    if (subTitleEl && data.subTitle) subTitleEl.innerText = data.subTitle;
    if (descEl && data.desc) descEl.innerText = data.desc;

    if (statsGrid) {
        statsGrid.innerHTML = '';
        const techList = Array.isArray(data.technologies) && data.technologies.length > 0
            ? data.technologies
            : (data.tech ? [data.tech] : []);

        techList.forEach((techName) => {
            const item = document.createElement('div');
            item.className = 'stat-item';
            const val = document.createElement('span');
            val.className = 'stat-value';
            val.innerText = techName;
            const lbl = document.createElement('span');
            lbl.className = 'stat-label';
            lbl.innerText = getTechCategoryLabel(techName);
            item.append(val, lbl);
            statsGrid.appendChild(item);
        });
    }

    modal.classList.add('active');
}

function openProjectModalFromCard(cardEl) {
    if (!cardEl) return;
    const title = cardEl.getAttribute('data-title') || '';
    const desc = cardEl.getAttribute('data-desc') || '';
    const techRaw = cardEl.getAttribute('data-tech') || '';
    const image = cardEl.getAttribute('data-image') || '/images/brow.png';
    const imagesRaw = cardEl.getAttribute('data-images') || '';
    const images = imagesRaw
        ? imagesRaw.split('|').map((name) => `/uploads/${name.trim()}`).filter(Boolean)
        : [image];
    const parts = techRaw.split(',').map((item) => item.trim()).filter(Boolean);

    openProjectModal({
        image,
        images,
        title,
        subTitle: title,
        desc,
        technologies: parts
    });
}

function closeProjectModal() {
    pauseModalVideos();
    document.getElementById('projectModal')?.classList.remove('active');
}

document.addEventListener('DOMContentLoaded', () => {
    const slider = document.getElementById('modalHeaderSlider');
    if (!slider) return;

    const handleSwipe = (endX) => {
        const diff = endX - touchStartX;
        if (Math.abs(diff) > 35) {
            if (diff < 0) nextModalSlide();
            else prevModalSlide();
        }
    };

    slider.addEventListener('touchstart', (e) => {
        if (totalModalSlides <= 1) return;
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    slider.addEventListener('touchend', (e) => {
        if (totalModalSlides <= 1) return;
        handleSwipe(e.changedTouches[0].screenX);
    }, { passive: true });

    slider.addEventListener('mousedown', (e) => {
        if (totalModalSlides <= 1 || e.target.closest('button, video')) return;
        isDraggingSlide = true;
        touchStartX = e.clientX;
    });

    window.addEventListener('mouseup', (e) => {
        if (!isDraggingSlide) return;
        isDraggingSlide = false;
        handleSwipe(e.clientX);
    });
});

let cvZoom = 1;
let cvNaturalWidth = 0;
let cvNaturalHeight = 0;
let cvCurrentImg = null;
let cvResizeRaf = 0;
const CV_MIN_ZOOM = 1;
const CV_MAX_ZOOM = 2.5;

document.addEventListener('click', (e) => {
    if (e.target === document.getElementById('projectModal')) {
        closeProjectModal();
    }
    if (e.target === document.getElementById('cvModal')) {
        closeCvModal();
    }
});

document.addEventListener('keydown', (e) => {
    const cvModal = document.getElementById('cvModal');
    if (cvModal?.classList.contains('active')) {
        if (e.key === 'Escape') {
            closeCvModal();
        }
        return;
    }
    const modal = document.getElementById('projectModal');
    if (!modal?.classList.contains('active')) return;
    if (e.key === 'Escape') closeProjectModal();
    else if (e.key === 'ArrowRight') nextModalSlide();
    else if (e.key === 'ArrowLeft') prevModalSlide();
});

window.addEventListener('resize', () => {
    const modal = document.getElementById('cvModal');
    if (!modal?.classList.contains('active') || !cvCurrentImg) return;
    cancelAnimationFrame(cvResizeRaf);
    cvResizeRaf = requestAnimationFrame(() => layoutCvModalImage());
});

document.addEventListener('DOMContentLoaded', () => {
    bindCvPreviewInteractions();
});

function bindCvPreviewInteractions() {
    const previewArea = document.getElementById('cvPreviewArea');
    if (!previewArea || previewArea.dataset.cvPanBound) return;
    previewArea.dataset.cvPanBound = '1';

    let isPanning = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let startScrollLeft = 0;
    let startScrollTop = 0;

    previewArea.addEventListener('mousedown', (e) => {
        if (e.button !== 0 || !cvCurrentImg || cvZoom <= 1) return;
        isPanning = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        startScrollLeft = previewArea.scrollLeft;
        startScrollTop = previewArea.scrollTop;
        previewArea.classList.add('is-dragging');
        e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
        if (!isPanning) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
            moved = true;
        }
        previewArea.scrollLeft = startScrollLeft - dx;
        previewArea.scrollTop = startScrollTop - dy;
    });

    window.addEventListener('mouseup', () => {
        if (!isPanning) return;
        isPanning = false;
        previewArea.classList.remove('is-dragging');
        if (moved) {
            setTimeout(() => {
                moved = false;
            }, 0);
        }
    });

    previewArea.addEventListener('click', (e) => {
        if (!cvCurrentImg || e.target !== cvCurrentImg) return;
        if (moved) {
            moved = false;
            return;
        }
        if (cvZoom <= 1) {
            const rect = cvCurrentImg.getBoundingClientRect();
            const relX = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5;
            const relY = rect.height > 0 ? (e.clientY - rect.top) / rect.height : 0.25;
            const targetZoom = previewArea.clientWidth < 460 ? 1.75 : 1.5;
            setCvZoom(targetZoom, { relX, relY });
        } else {
            setCvZoom(1);
        }
    });
}

function layoutCvModalImage(focalPoint = null) {
    const modal = document.getElementById('cvModal');
    const card = modal?.querySelector('.cv-modal-card');
    const previewArea = document.getElementById('cvPreviewArea');
    const footer = modal?.querySelector('.cv-modal-footer');
    if (!modal || !card || !previewArea || !cvCurrentImg || !cvNaturalWidth || !cvNaturalHeight) return;

    const prevImgW = cvCurrentImg.offsetWidth;
    const prevImgH = cvCurrentImg.offsetHeight;
    const prevCenterRatioX = prevImgW > 0 ? (previewArea.scrollLeft + previewArea.clientWidth / 2) / prevImgW : 0.5;
    const prevCenterRatioY = prevImgH > 0 ? (previewArea.scrollTop + previewArea.clientHeight / 2) / prevImgH : 0;
    const wasZoomed = cvZoom > 1 && previewArea.classList.contains('is-zoomed');

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw <= 600;

    const cardStyle = getComputedStyle(card);
    const previewStyle = getComputedStyle(previewArea);
    const padX = (parseFloat(cardStyle.paddingLeft) || 0) + (parseFloat(cardStyle.paddingRight) || 0);
    const padY = (parseFloat(cardStyle.paddingTop) || 0) + (parseFloat(cardStyle.paddingBottom) || 0);
    const cardBorderX = (parseFloat(cardStyle.borderLeftWidth) || 0) + (parseFloat(cardStyle.borderRightWidth) || 0);
    const cardBorderY = (parseFloat(cardStyle.borderTopWidth) || 0) + (parseFloat(cardStyle.borderBottomWidth) || 0);
    const previewBorderX = (parseFloat(previewStyle.borderLeftWidth) || 0) + (parseFloat(previewStyle.borderRightWidth) || 0);
    const previewBorderY = (parseFloat(previewStyle.borderTopWidth) || 0) + (parseFloat(previewStyle.borderBottomWidth) || 0);

    const overlayMarginX = isMobile ? 16 : 32;
    const overlayMarginY = isMobile ? 16 : 32;
    const maxCardW = Math.min(vw - overlayMarginX, Math.floor(vw * (isMobile ? 0.96 : 0.94)), 1200);
    const maxCardH = Math.min(vh - overlayMarginY, Math.floor(vh * 0.95));

    const footerH = footer ? footer.offsetHeight : 0;

    const availPreviewW = Math.max(200, Math.floor(maxCardW - padX - cardBorderX - previewBorderX));
    const availPreviewH = Math.max(200, Math.floor(maxCardH - padY - cardBorderY - footerH - previewBorderY));

    const ratio = cvNaturalWidth / cvNaturalHeight;
    let fitW = availPreviewW;
    let fitH = fitW / ratio;
    if (fitH > availPreviewH) {
        fitH = availPreviewH;
        fitW = fitH * ratio;
    }
    fitW = Math.max(160, Math.round(fitW));
    fitH = Math.max(160, Math.round(fitH));

    if (cvZoom <= 1) {
        previewArea.classList.remove('is-zoomed');
        previewArea.style.width = `${fitW + previewBorderX}px`;
        previewArea.style.height = `${fitH + previewBorderY}px`;
        cvCurrentImg.style.width = '100%';
        cvCurrentImg.style.height = '100%';
        previewArea.scrollTop = 0;
        previewArea.scrollLeft = 0;
    } else {
        const zoomedW = Math.round(fitW * cvZoom);
        const zoomedH = Math.round(fitH * cvZoom);
        let boxW = Math.min(availPreviewW, zoomedW);
        let boxH = Math.min(availPreviewH, zoomedH);

        previewArea.classList.add('is-zoomed');
        previewArea.style.width = `${boxW + previewBorderX}px`;
        previewArea.style.height = `${boxH + previewBorderY}px`;
        cvCurrentImg.style.width = `${zoomedW}px`;
        cvCurrentImg.style.height = `${zoomedH}px`;

        const vScrollbarW = previewArea.offsetWidth - previewArea.clientWidth - previewBorderX;
        if (vScrollbarW > 0 && boxW < availPreviewW) {
            boxW = Math.min(availPreviewW, zoomedW + vScrollbarW);
            previewArea.style.width = `${boxW + previewBorderX}px`;
        }

        const hScrollbarH = previewArea.offsetHeight - previewArea.clientHeight - previewBorderY;
        if (hScrollbarH > 0 && boxH < availPreviewH) {
            boxH = Math.min(availPreviewH, zoomedH + hScrollbarH);
            previewArea.style.height = `${boxH + previewBorderY}px`;
        }

        if (focalPoint) {
            previewArea.scrollLeft = Math.max(0, focalPoint.relX * zoomedW - previewArea.clientWidth / 2);
            previewArea.scrollTop = Math.max(0, focalPoint.relY * zoomedH - previewArea.clientHeight / 2);
        } else if (wasZoomed) {
            previewArea.scrollLeft = Math.max(0, prevCenterRatioX * zoomedW - previewArea.clientWidth / 2);
            previewArea.scrollTop = Math.max(0, prevCenterRatioY * zoomedH - previewArea.clientHeight / 2);
        } else {
            previewArea.scrollLeft = Math.max(0, (zoomedW - previewArea.clientWidth) / 2);
            previewArea.scrollTop = 0;
        }
    }

    card.style.width = 'fit-content';
}

function setCvZoom(nextZoom, focalPoint = null) {
    cvZoom = Math.min(CV_MAX_ZOOM, Math.max(CV_MIN_ZOOM, Math.round(nextZoom * 100) / 100));
    layoutCvModalImage(focalPoint);
}

function resetCvModalState(card, previewArea) {
    cvZoom = 1;
    cvNaturalWidth = 0;
    cvNaturalHeight = 0;
    cvCurrentImg = null;
    card.classList.remove('is-image', 'is-pdf', 'is-fallback');
    card.style.width = '';
    previewArea.classList.remove('is-zoomed', 'is-dragging', 'is-loading');
    previewArea.style.width = '';
    previewArea.style.height = '';
    previewArea.innerHTML = '';
}

function openCvModal(triggerEl) {
    const modal = document.getElementById('cvModal');
    const card = modal?.querySelector('.cv-modal-card');
    const previewArea = document.getElementById('cvPreviewArea');
    const downloadBtn = document.getElementById('cvDownloadBtn');
    if (!modal || !card || !previewArea || !triggerEl) return;

    const cvUrl = triggerEl.getAttribute('data-cv-url') || '';
    const cvName = triggerEl.getAttribute('data-cv-name') || 'CV';
    if (!cvUrl) return;

    bindCvPreviewInteractions();
    resetCvModalState(card, previewArea);

    if (downloadBtn) {
        downloadBtn.href = cvUrl;
        downloadBtn.setAttribute('download', cvName);
    }

    const cleanUrl = cvUrl.split('?')[0].toLowerCase();

    if (/\.(png|jpg|jpeg|webp|gif)$/i.test(cleanUrl)) {
        card.classList.add('is-image');
        previewArea.classList.add('is-loading');

        const img = document.createElement('img');
        img.alt = 'Preview CV';
        img.className = 'cv-modal-img';
        cvCurrentImg = img;

        let settled = false;
        const applyImageLayout = () => {
            if (settled || cvCurrentImg !== img) return;
            settled = true;
            previewArea.classList.remove('is-loading');
            cvNaturalWidth = img.naturalWidth || 1;
            cvNaturalHeight = img.naturalHeight || 1;
            layoutCvModalImage();
            modal.classList.add('active');
        };

        img.onload = applyImageLayout;
        img.onerror = () => {
            if (settled || cvCurrentImg !== img) return;
            settled = true;
            cvCurrentImg = null;
            card.classList.remove('is-image');
            card.classList.add('is-fallback');
            previewArea.classList.remove('is-loading');
            previewArea.style.width = '';
            previewArea.style.height = '';
            previewArea.innerHTML = '';
            const notice = document.createElement('div');
            notice.className = 'cv-modal-fallback';
            notice.textContent = 'Pratinjau CV tidak dapat dimuat. Silakan klik Unduh CV di bawah.';
            previewArea.appendChild(notice);
            modal.classList.add('active');
        };

        img.src = cvUrl;
        previewArea.appendChild(img);

        if (img.complete && img.naturalWidth > 0) {
            applyImageLayout();
        } else {
            modal.classList.add('active');
        }
        return;
    } else if (/\.pdf$/i.test(cleanUrl)) {
        card.classList.add('is-pdf');
        const iframe = document.createElement('iframe');
        iframe.src = cvUrl;
        iframe.title = 'Preview CV';
        iframe.className = 'cv-modal-iframe';
        previewArea.appendChild(iframe);
    } else {
        card.classList.add('is-fallback');
        const notice = document.createElement('div');
        notice.className = 'cv-modal-fallback';
        notice.textContent = 'Pratinjau langsung tidak tersedia untuk format berkas ini. Silakan klik Unduh CV di bawah.';
        previewArea.appendChild(notice);
    }

    modal.classList.add('active');
}

function closeCvModal() {
    document.getElementById('cvModal')?.classList.remove('active');
}
