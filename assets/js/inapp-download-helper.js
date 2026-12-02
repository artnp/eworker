(function () {
    'use strict';

    const ua = navigator.userAgent || navigator.vendor || window.opera || '';
    const isLine = /\bLine\//i.test(ua) || /\bLINE\b/i.test(ua);
    const isFB = /FBAV|FBAN|Messenger|Instagram/i.test(ua);
    const isInApp = isLine || isFB || /Fastwork/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)
        || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua));

    // 1. Auto-redirect LINE In-App Browser to external browser (Safari / Chrome)
    if (isLine && /^https?:/i.test(window.location.protocol)) {
        const currentUrl = window.location.href;
        if (isAndroid) {
            try {
                window.location.href = 'intent://' + currentUrl.replace(/^https?:\/\//, '') + '#Intent;scheme=https;action=android.intent.action.VIEW;end';
                return;
            } catch (_) { }
        } else if (!window.location.search.includes('openExternalBrowser=1')) {
            try {
                const sep = currentUrl.includes('?') ? '&' : '?';
                window.location.href = currentUrl + sep + 'openExternalBrowser=1';
                return;
            } catch (_) { }
        }
    }

    function openExternalBrowser() {
        const currentUrl = window.location.href;
        if (isLine) {
            if (isAndroid) {
                window.location.href = 'intent://' + currentUrl.replace(/^https?:\/\//, '') + '#Intent;scheme=https;action=android.intent.action.VIEW;end';
                return;
            }
            const sep = currentUrl.includes('?') ? '&' : '?';
            window.location.href = currentUrl.includes('openExternalBrowser=1') ? currentUrl : (currentUrl + sep + 'openExternalBrowser=1');
            return;
        }
        if (isAndroid) {
            window.location.href = 'intent://' + currentUrl.replace(/^https?:\/\//, '') + '#Intent;scheme=https;action=android.intent.action.VIEW;end';
            return;
        }
        alert('วิธีเปิดใน Safari / เบราว์เซอร์:\n1. แตะปุ่ม ⋯ (มุมล่างขวา หรือมุมบนขวา)\n2. เลือก "เปิดในเบราว์เซอร์" หรือ "Open in Safari"');
    }

    // 2. Show non-intrusive top bar in Facebook / Messenger / In-App Browser
    function initInAppBanner() {
        if (!isInApp || document.getElementById('eworker-inapp-bar')) return;
        const bar = document.createElement('div');
        bar.id = 'eworker-inapp-bar';
        bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99998;background:linear-gradient(135deg,#f97316,#dc2626);color:#fff;padding:8px 12px;font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;box-shadow:0 2px 12px rgba(0,0,0,0.3);font-family:inherit;';
        const appLabel = isFB ? 'Facebook/Messenger' : (isLine ? 'LINE' : 'แอปแชท');
        bar.innerHTML = `
            <span>⚠️ เปิดผ่าน ${appLabel} อาจดาวน์โหลดไฟล์ไม่ติด</span>
            <button type="button" id="eworker-inapp-open-btn" style="background:#fff;color:#dc2626;border:none;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;">🌐 เปิดในเบราว์เซอร์</button>
            <button type="button" id="eworker-inapp-close-btn" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:2px 7px;font-size:11px;cursor:pointer;">✕</button>
        `;
        document.body.appendChild(bar);
        const openBtn = document.getElementById('eworker-inapp-open-btn');
        const closeBtn = document.getElementById('eworker-inapp-close-btn');
        if (openBtn) openBtn.onclick = openExternalBrowser;
        if (closeBtn) closeBtn.onclick = () => bar.remove();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initInAppBanner);
    } else {
        initInAppBanner();
    }

    // 3. Fallback Save Modal for In-App Browsers
    function showMobileSaveModal(srcUrl, filename, isImage) {
        let modal = document.getElementById('eworker-inapp-save-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'eworker-inapp-save-modal';
            modal.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.92);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:16px;';
            modal.innerHTML = `
                <div style="background:#1e293b;border:1px solid rgba(255,255,255,0.15);border-radius:18px;padding:18px;max-width:420px;width:100%;text-align:center;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,0.5);">
                    <div id="eworker-save-title" style="font-size:16px;font-weight:700;color:#34d399;margin-bottom:6px;">📱 บันทึกไฟล์ลงเครื่อง</div>
                    <div id="eworker-save-desc" style="font-size:13px;color:#cbd5e1;margin-bottom:12px;line-height:1.45;"></div>
                    <div id="eworker-save-img-wrap" style="background:#0f172a;border-radius:12px;padding:8px;margin-bottom:14px;max-height:52vh;overflow:auto;">
                        <img id="eworker-save-img" src="" alt="Preview" style="max-width:100%;max-height:48vh;object-fit:contain;border-radius:8px;user-select:auto;-webkit-user-select:auto;-webkit-touch-callout:default;">
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" id="eworker-save-browser-btn" style="flex:1;min-width:140px;padding:10px 12px;border-radius:10px;border:none;background:#0ea5e9;color:#fff;font-weight:700;font-size:13px;cursor:pointer;">🌐 เปิดในเบราว์เซอร์</button>
                        <button type="button" id="eworker-save-close-btn" style="padding:10px 16px;border-radius:10px;border:none;background:rgba(255,255,255,0.14);color:#fff;font-weight:600;font-size:13px;cursor:pointer;">ปิด</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.style.display = 'none';
            });
            document.getElementById('eworker-save-browser-btn').onclick = openExternalBrowser;
            document.getElementById('eworker-save-close-btn').onclick = () => { modal.style.display = 'none'; };
        }

        const descEl = document.getElementById('eworker-save-desc');
        const wrapEl = document.getElementById('eworker-save-img-wrap');
        const imgEl = document.getElementById('eworker-save-img');

        if (isImage) {
            descEl.innerHTML = '<strong>แตะค้างที่รูปภาพด้านล่าง</strong> แล้วเลือก <strong>"บันทึกรูปภาพ"</strong><br>หรือกดเปิดในเบราว์เซอร์เพื่อดาวน์โหลดทันที';
            wrapEl.style.display = 'block';
            imgEl.src = srcUrl;
        } else {
            descEl.innerHTML = `เบราว์เซอร์ในแอปแชทไม่รองรับการดาวน์โหลดไฟล์ <strong>${filename || ''}</strong><br>กรุณากดปุ่ม <strong>"เปิดในเบราว์เซอร์"</strong> ด้านล่างเพื่อดาวน์โหลด`;
            wrapEl.style.display = 'none';
            imgEl.src = '';
        }
        modal.style.display = 'flex';
    }

    function dataUrlToBlobSync(dataUrl) {
        try {
            const parts = dataUrl.split(',');
            if (parts.length < 2) return null;
            const mimeMatch = parts[0].match(/:(.*?);/);
            const mime = mimeMatch ? mimeMatch[1] : 'image/png';
            const bstr = atob(parts[1].trim());
            const u8arr = new Uint8Array(bstr.length);
            for (let i = 0; i < bstr.length; i++) u8arr[i] = bstr.charCodeAt(i);
            return new Blob([u8arr], { type: mime });
        } catch (_) {
            return null;
        }
    }

    // 4. Upgrade <a download> clicks on mobile & in-app browsers
    if (isMobile || isInApp) {
        const origClick = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
            const href = this.getAttribute('href') || this.href || '';
            const downloadName = this.getAttribute('download');

            if (
                !downloadName ||
                this.dataset.eworkerBypass === '1' ||
                (!href.startsWith('data:') && !href.startsWith('blob:'))
            ) {
                return origClick.apply(this, arguments);
            }

            const isImage = href.startsWith('data:image/')
                || /\.(png|jpe?g|webp|gif|svg)$/i.test(downloadName);

            // Synchronous path for data: URLs to preserve iOS User Gesture for navigator.share
            if (href.startsWith('data:')) {
                const blob = dataUrlToBlobSync(href);
                if (blob && typeof File !== 'undefined' && navigator.share && navigator.canShare) {
                    try {
                        const file = new File([blob], downloadName || 'image.png', { type: blob.type || 'image/png' });
                        if (navigator.canShare({ files: [file] })) {
                            navigator.share({ files: [file], title: downloadName || 'image.png' }).catch((err) => {
                                if (err && err.name === 'AbortError') return;
                                if (isInApp) showMobileSaveModal(href, downloadName, isImage);
                                else {
                                    this.dataset.eworkerBypass = '1';
                                    origClick.call(this);
                                }
                            });
                            return;
                        }
                    } catch (_) { }
                }
                if (isInApp) {
                    showMobileSaveModal(href, downloadName, isImage);
                    return;
                }
                return origClick.apply(this, arguments);
            }

            // Async path for blob: URLs
            if (href.startsWith('blob:')) {
                (async () => {
                    try {
                        const res = await fetch(href);
                        const blob = await res.blob();
                        const blobIsImage = isImage || (blob.type && blob.type.startsWith('image/'));
                        if (typeof File !== 'undefined' && navigator.share && navigator.canShare) {
                            const file = new File([blob], downloadName || 'file', { type: blob.type || 'application/octet-stream' });
                            if (navigator.canShare({ files: [file] })) {
                                try {
                                    await navigator.share({ files: [file], title: downloadName || 'file' });
                                    return;
                                } catch (shareErr) {
                                    if (shareErr && shareErr.name === 'AbortError') return;
                                }
                            }
                        }
                        if (isInApp) {
                            showMobileSaveModal(href, downloadName, blobIsImage);
                            return;
                        }
                    } catch (_) {
                        if (isInApp) {
                            showMobileSaveModal(href, downloadName, isImage);
                            return;
                        }
                    }
                    this.dataset.eworkerBypass = '1';
                    origClick.call(this);
                })();
                return;
            }
        };
    }
})();
