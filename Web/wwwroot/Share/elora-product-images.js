/* Shared upload validation and preview preparation. Persistence remains in the product API. */
(function () {
    'use strict';
    const MAX_BYTES = 10 * 1024 * 1024, MAX_SIDE = 1600;
    const ar = () => document.documentElement.lang.startsWith('ar');
    const text = (en, arabic) => ar() ? arabic : en;
    const types = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
    function validate(file, bytes) {
        const ext = String(file.name || '').split('.').pop().toLowerCase();
        if (!types[ext] || file.type && file.type !== types[ext]) throw Error(text('Choose a JPG, JPEG, PNG or WebP image.', 'اختاري صورة JPG أو JPEG أو PNG أو WebP.'));
        if (!file.size || file.size > MAX_BYTES) throw Error(text('Each image must be 10 MB or smaller.', 'حجم كل صورة يجب ألا يتجاوز 10 ميجابايت.'));
        if (bytes) {
            const b = new Uint8Array(bytes);
            const mime = b[0] === 255 && b[1] === 216 && b[2] === 255 ? 'image/jpeg'
                : [137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v) ? 'image/png'
                : b.length >= 12 && String.fromCharCode(...b.slice(0,4))==='RIFF' && String.fromCharCode(...b.slice(8,12))==='WEBP' ? 'image/webp' : '';
            if (mime !== types[ext]) throw Error(text('The file content does not match a supported image type.', 'محتوى الملف لا يطابق نوع صورة مدعوم.'));
        }
    }
    async function prepare(file) {
        validate(file);
        validate(file, await file.slice(0,12).arrayBuffer());
        const url = URL.createObjectURL(file), image = new Image();
        try {
            image.src = url;
            await image.decode();
            if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 40000000)
                throw Error(text('Export an image of 40 megapixels or less.', 'استخدمي صورة بدقة 40 ميجابكسل أو أقل.'));
            const ratio = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
            const context = canvas.getContext('2d');
            if (!context) throw Error('Image processing is unavailable.');
            context.drawImage(image,0,0,canvas.width,canvas.height);
            const data = canvas.toDataURL('image/webp',0.85);
            if (!data.startsWith('data:image/')) throw Error('Image processing failed.');
            return data;
        } catch (error) {
            throw Error(error.message && error.name !== 'EncodingError' ? error.message : text('This image is damaged or unreadable. Choose another image.', 'تعذّر قراءة الصورة. اختاري صورة أخرى.'));
        } finally { URL.revokeObjectURL(url); }
    }
    function feedback(input, message, error = true) {
        const id = input.id + 'UploadFeedback';
        let node = document.getElementById(id);
        if (!node) {
            node = document.createElement('p'); node.id = id;
            node.className = 'elora-image-feedback'; node.setAttribute('role','status');
            node.setAttribute('aria-live','polite'); input.insertAdjacentElement('afterend',node);
            input.setAttribute('aria-describedby', [input.getAttribute('aria-describedby'),id].filter(Boolean).join(' '));
        }
        node.textContent = message; node.hidden = !message;
        node.classList.toggle('is-error',!!message && error);
        input.setAttribute('aria-invalid',String(!!message && error));
    }
    window.EloraProductImages = { prepare, validate, feedback, MAX_BYTES, MAX_SIDE };
})();
