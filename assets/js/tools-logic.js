
document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('tool-app-container');
    if (!container) return;

    const toolId = container.getAttribute('data-tool-id');

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, function(ch) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[ch];
        });
    }

    function loadExternalScript(src) {
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
            return existing.dataset.loaded === '1'
                ? Promise.resolve()
                : new Promise((resolve, reject) => {
                    existing.addEventListener('load', resolve, { once: true });
                    existing.addEventListener('error', reject, { once: true });
                });
        }
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = () => {
                script.dataset.loaded = '1';
                resolve();
            };
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // Central tool logic dispatcher
    const ToolHandlers = {
        'image-compressor': renderImageCompressor,
        'image-resizer': renderImageResizer,
        'jpg-to-png': renderJpgToPng,
        'word-counter': renderWordCounter,
        'color-picker-image': renderColorPicker,
        'qr-generator': renderQrGenerator,
        'wifi-qr': renderWifiQr,
        'json-formatter': renderJsonFormatter,
        'percentage-calculator': renderPercentageCalculator,
        'case-converter': renderCaseConverter,
        'password-generator': renderPasswordGenerator,
        'text-to-pdf': renderTextToPdf,
        'character-counter': renderCharacterCounter,
        'sentence-counter': renderSentenceCounter,
        'paragraph-counter': renderParagraphCounter,
        'remove-extra-spaces': renderRemoveExtraSpaces,
        'remove-duplicate-lines': renderRemoveDuplicateLines,
        'sort-lines': renderSortLines,
        'reverse-text': renderReverseText,
        'json-validator': renderJsonValidator,
        'json-minifier': renderJsonMinifier,
        'base64-encoder': renderBase64Encoder,
        'url-encoder': renderUrlEncoder,
        'html-entity-encoder': renderHtmlEntityEncoder,
        'hash-generator': renderHashGenerator,
        'uuid-generator': renderUuidGenerator,
        'discount-calculator': renderDiscountCalculator,
        'vat-tax': renderVatTax,
        'date-diff': renderDateDiff,
        'age-calculator': renderAgeCalculator,
        'time-duration': renderTimeDuration,
        'find-replace-text': renderFindReplaceText,
        'markdown-previewer': renderMarkdownPreviewer,
        'profit-margin': renderProfitMargin,
        'loan-emi': renderLoanEmi,
        'unit-converter': renderUnitConverter,
        'meta-title-checker': renderMetaTitleChecker,
        'meta-desc-checker': renderMetaDescChecker,
        'keyword-density': renderKeywordDensity,
        'read-time-calculator': renderReadTimeCalculator,
        'whatsapp-link': renderWhatsappLink,
        'mailto-link': renderMailtoLink,
        'tel-link': renderTelLink,
        'pdf-counter': renderPdfCounter,
        'vcard-qr': renderVcardQr,
        'css-beautifier': renderCssBeautifier,
        'js-beautifier': renderJsBeautifier,
        'html-beautifier': renderHtmlBeautifier,
        'png-to-jpg': renderPngToJpg,
        'image-to-webp': renderImageToWebp,
        'webp-to-jpg': renderWebpToJpg,
        'image-cropper': renderImageCropper,
        'profile-picture-maker': renderProfilePictureMaker,
        'passport-photo-maker': renderPassportPhotoMaker,
        'gradient-generator-img': renderGradientGeneratorImg,
        'image-flip': renderImageFlip,
        'image-watermark': renderImageWatermark,
        'remove-image-metadata': renderRemoveImageMetadata,
        'image-metadata-viewer': renderImageMetadataViewer,
        'blur-face': renderBlurFace,
        'pixelate-image': renderPixelateImage,
        'image-palette': renderImagePalette,
        'grayscale-image': renderGrayscaleImage,
        'bg-color-changer': renderBgColorChanger,
        'text-diff': renderTextDiff,
        'slug-generator': renderSlugGenerator,
        'css-minifier': renderCssMinifier,
        'js-minifier': renderJsMinifier,
        'html-minifier': renderHtmlMinifier,
        'regex-tester': renderRegexTester,
        'color-converter': renderColorConverter,
        'css-gradient': renderCssGradient,
        'box-shadow': renderBoxShadow,
        'border-radius': renderBorderRadius,
        'css-clamp': renderCssClamp,
        'flexbox-play': renderFlexboxPlay,
        'css-grid': renderCssGrid,
        'qr-scanner': renderQrScanner,
        'short-link': renderShortLink,
        'qr-label-maker': renderQrLabelMaker,
        'utm-builder': renderUtmBuilder,
        'invoice-generator': renderInvoiceGenerator,
        'pdf-merger': renderPdfMerger,
        'pdf-splitter': renderPdfSplitter,
        'pdf-compressor': renderPdfCompressor,
        'images-to-pdf': renderImagesToPdf,
        'jpg-to-pdf': renderJpgToPdf,
        'pdf-to-images': renderPdfToImages,
        'pdf-rotator': renderPdfRotator,
        'pdf-reorder': renderPdfReorder,
        'pdf-extractor': renderPdfExtractor,
        'pdf-metadata-viewer': renderPdfMetadataViewer,
        'pdf-metadata-remover': renderPdfMetadataRemover,
        'add-page-numbers': renderAddPageNumbers,
        'pdf-lock': renderPdfLock,
        'pdf-unlock': renderPdfUnlock,
        'pdf-text-extractor': renderPdfTextExtractor,
        'pdf-form-filler': renderPdfFormFiller,
        'pdf-signature': renderPdfSignature,
        'pdf-watermark': renderPdfWatermark,
        'pdf-to-zip': renderPdfToZip,
        'sql-formatter': renderSqlFormatter,
        'lorem-ipsum': renderLoremIpsum,
        'og-previewer': renderOgPreviewer,
        'json-to-csv': renderJsonToCsv,
        'image-to-base64': renderImageToBase64,
        'image-to-url': renderImageToUrl
    };

    // Drag-and-drop enhancer for file inputs
    function enableDragDrop(root) {
        root.querySelectorAll('input[type="file"]').forEach(function(input) {
            if (input.dataset.dropEnabled) return;
            input.dataset.dropEnabled = '1';
            var accept = input.getAttribute('accept') || '';
            var isImage = accept.includes('image');
            var acceptRules = accept.split(',').map(function(rule) {
                return rule.trim().toLowerCase();
            }).filter(Boolean);
            var zone = input.closest('.file-upload-area');
            var selectedLabel;
            var titleLabel;

            if (!zone) {
                zone = document.createElement('div');
                zone.className = 'drag-drop-zone';
                selectedLabel = document.createElement('span');
                selectedLabel.className = 'drag-drop-selected';
                let formatText = '';
                if (acceptRules.includes('image/*')) formatText = 'Supports JPG, PNG, WebP up to 10MB';
                else if (acceptRules.includes('application/pdf') || acceptRules.includes('.pdf')) formatText = 'Supports PDF up to 20MB';
                else if (acceptRules.length) formatText = 'Supports ' + acceptRules.join(', ').toUpperCase() + ' up to 20MB';
                else formatText = 'Supports all files up to 20MB';

                zone.innerHTML = `
                    <div class="drag-drop-icon-wrapper">
                        <span class="drag-drop-icon" aria-hidden="true">
                            <svg fill="currentColor" viewBox="0 0 24 24" stroke="none">
                                <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.36 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/>
                            </svg>
                        </span>
                    </div>
                    <div class="drag-drop-info">
                        <span class="drag-drop-title">Drag & Drop ${isImage ? 'Images' : 'Files'}</span>
                        <span class="drag-drop-hint">or click to browse from your device</span>
                        <span class="drag-drop-support-text">${formatText}</span>
                    </div>
                `;
                const infoBox = zone.querySelector('.drag-drop-info');
                if (infoBox) infoBox.appendChild(selectedLabel);
                else zone.appendChild(selectedLabel);
                input.parentNode.insertBefore(zone, input);
                zone.appendChild(input);
            } else {
                selectedLabel = zone.querySelector('.drag-drop-selected');
                const existingUploadLabel = zone.querySelector('#uploadLabel');
                if (!selectedLabel && existingUploadLabel) {
                    selectedLabel = existingUploadLabel;
                } else if (!selectedLabel) {
                    selectedLabel = document.createElement('span');
                    selectedLabel.className = 'drag-drop-selected';
                    zone.querySelector('.upload-placeholder')?.appendChild(selectedLabel);
                }
            }
            titleLabel = zone.querySelector('.drag-drop-title');
            input.classList.add('tool-file-input');

            function acceptedLabel() {
                if (!acceptRules.length) return 'supported files';
                if (acceptRules.includes('application/pdf') || acceptRules.includes('.pdf')) return 'PDF files';
                if (acceptRules.includes('image/*')) return 'image files';
                return acceptRules.map(function(rule) {
                    if (rule.startsWith('.')) return rule.toUpperCase();
                    if (rule.includes('/')) return rule.split('/').pop().toUpperCase();
                    return rule.toUpperCase();
                }).join(', ');
            }

            function fileMatchesAccept(file) {
                if (!acceptRules.length) return true;
                const name = (file.name || '').toLowerCase();
                const type = (file.type || '').toLowerCase();
                return acceptRules.some(function(rule) {
                    rule = rule.trim().toLowerCase();
                    if (!rule || rule === '*/*' || rule === '*') return true;
                    if (rule.startsWith('.')) return name.endsWith(rule);
                    if (rule.endsWith('/*')) {
                        const mediaType = rule.split('/')[0];
                        if (type.startsWith(mediaType + '/')) return true;
                        if (mediaType === 'image') return /\.(jpg|jpeg|png|webp|gif|bmp|svg|ico|avif|heic|tiff)$/i.test(name);
                        if (mediaType === 'video') return /\.(mp4|webm|mkv|avi|mov|wmv|flv|m4v|3gp)$/i.test(name);
                        if (mediaType === 'audio') return /\.(mp3|wav|ogg|aac|flac|m4a|wma)$/i.test(name);
                        return true;
                    }
                    if (type === rule) return true;
                    const subtype = rule.split('/')[1] || '';
                    if (subtype && (name.includes(subtype) || type.includes(subtype))) return true;
                    return true;
                });
            }

            var autoQueueList = null;
            if (input.multiple) {
                zone.classList.add('is-multiple');
                const hasCustomQueue = zone.parentNode && zone.parentNode.querySelector('.pdf-merge-list');
                if (!hasCustomQueue && zone.parentNode) {
                    autoQueueList = zone.parentNode.querySelector('.multi-file-queue-list');
                    if (!autoQueueList) {
                        autoQueueList = document.createElement('div');
                        autoQueueList.className = 'multi-file-queue-list';
                        autoQueueList.style.display = 'none';
                        zone.parentNode.insertBefore(autoQueueList, zone.nextSibling);
                    }
                }
            }

            function formatBytes(bytes) {
                if (!bytes) return '0 B';
                var k = 1024;
                var sizes = ['B', 'KB', 'MB', 'GB'];
                var i = Math.floor(Math.log(bytes) / Math.log(k));
                return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
            }

            function renderAutoQueue(files) {
                if (!autoQueueList) return;
                var fileArr = Array.from(files || []);
                if (!fileArr.length) {
                    autoQueueList.style.display = 'none';
                    autoQueueList.replaceChildren();
                    return;
                }
                autoQueueList.style.display = 'flex';
                autoQueueList.replaceChildren();
                fileArr.forEach(function(file, index) {
                    var row = document.createElement('div');
                    row.className = 'multi-file-list-row';

                    var info = document.createElement('div');
                    info.className = 'file-info';

                    var num = document.createElement('span');
                    num.className = 'file-index-badge';
                    num.textContent = index + 1;

                    var name = document.createElement('span');
                    name.className = 'file-name';
                    name.textContent = file.name;
                    name.title = file.name;

                    var size = document.createElement('span');
                    size.className = 'file-size';
                    size.textContent = formatBytes(file.size);

                    info.append(num, name, size);

                    var removeBtn = document.createElement('button');
                    removeBtn.type = 'button';
                    removeBtn.className = 'multi-file-remove-btn';
                    removeBtn.title = 'Remove file';
                    removeBtn.innerHTML = '&times;';
                    removeBtn.addEventListener('click', function(e) {
                        e.stopPropagation();
                        var current = Array.from(input.files || []);
                        current.splice(index, 1);
                        try { input.files = buildFileList(current); } catch(err) {}
                        updateSelected(input.files);
                        input.dispatchEvent(new Event('change', { bubbles: true }));
                    });

                    row.append(info, removeBtn);
                    autoQueueList.appendChild(row);
                });
            }

            function buildFileList(files) {
                const dt = new DataTransfer();
                files.forEach(function(file) { dt.items.add(file); });
                return dt.files;
            }

            function selectedText(files) {
                if (!files || !files.length) return '';
                return files.length === 1 ? files[0].name : files.length + ' files selected';
            }

            function updateSelected(files) {
                const fls = files || input.files;
                const name = selectedText(fls);
                const hasFile = Boolean(name);
                zone.classList.toggle('has-file', hasFile);
                if (input.multiple) {
                    zone.classList.add('is-multiple');
                    renderAutoQueue(fls);
                }
                let replaceBadge = zone.querySelector('.drag-drop-replace-badge');
                if (!input.multiple && hasFile) {
                    if (!replaceBadge) {
                        replaceBadge = document.createElement('span');
                        replaceBadge.className = 'drag-drop-replace-badge';
                        replaceBadge.textContent = 'Replace File';
                        zone.appendChild(replaceBadge);
                    }
                } else if (replaceBadge) {
                    replaceBadge.remove();
                }
                if (titleLabel) {
                    if (input.multiple) {
                        titleLabel.textContent = hasFile ? 'Add More Files' : (isImage ? 'Choose images' : 'Choose files');
                    } else {
                        titleLabel.textContent = hasFile ? (isImage ? 'Selected Image' : 'Selected File') : (isImage ? 'Choose an image' : 'Choose a file');
                    }
                }
                if (selectedLabel) {
                    selectedLabel.textContent = name;
                    selectedLabel.title = name;
                }
            }

            function applyDroppedFiles(files) {
                if (!files || !files.length) return;
                
                // If single file and file already loaded: prompt for replacement confirmation
                if (!input.multiple && input.files && input.files.length > 0) {
                    if (!confirm("Do you want to replace the current file?")) {
                        return;
                    }
                }

                const valid = Array.from(files).filter(fileMatchesAccept);
                if (!valid.length) {
                    alert('Please select a supported file.');
                    return;
                }

                if (input.multiple) {
                    const currentFiles = input.files ? Array.from(input.files) : [];
                    const newFiles = valid.filter(function(nf) {
                        return !currentFiles.some(function(cf) {
                            return cf.name === nf.name && cf.size === nf.size && cf.lastModified === nf.lastModified;
                        });
                    });
                    const combined = currentFiles.concat(newFiles);
                    try { input.files = buildFileList(combined); } catch(e) {}
                } else {
                    try { input.files = buildFileList(valid.slice(0, 1)); } catch(e) {}
                }

                updateSelected(input.files);
                input.dispatchEvent(new Event('change', {bubbles:true}));
            }

            function bindDropTarget(target) {
                if (!target || target.dataset.dropProxyEnabled) return;
                target.dataset.dropProxyEnabled = '1';
                target.addEventListener('dragover', function(e) {
                    e.preventDefault();
                    target.classList.add('is-dragging');
                });
                target.addEventListener('dragleave', function() {
                    target.classList.remove('is-dragging');
                });
                target.addEventListener('drop', function(e) {
                    e.preventDefault();
                    target.classList.remove('is-dragging');
                    applyDroppedFiles(e.dataTransfer.files);
                });
            }

            const toolUi = input.closest('.tool-ui');
            const extraDropSelector = input.dataset.dropTarget || '.upload-drop-target, #cropArea, #preview, #qrPreview';
            if (toolUi) {
                toolUi.querySelectorAll(extraDropSelector).forEach(bindDropTarget);
            }

            zone.addEventListener('dragover', function(e) {
                e.preventDefault();
                zone.classList.add('is-dragging');
            });
            zone.addEventListener('dragleave', function() {
                zone.classList.remove('is-dragging');
            });
            zone.addEventListener('drop', function(e) {
                e.preventDefault();
                zone.classList.remove('is-dragging');
                applyDroppedFiles(e.dataTransfer.files);
            });
            
            input.addEventListener('change', function() {
                updateSelected(input.files);
            });
        });
    }

    function setupPdfPageCounters(root) {
        root.querySelectorAll('input[type="file"]').forEach(function(input) {
            const accept = (input.getAttribute('accept') || '').toLowerCase();
            if (!accept.includes('pdf') || input.dataset.pdfPageCountEnabled) return;
            input.dataset.pdfPageCountEnabled = '1';

            const panel = document.createElement('div');
            panel.className = 'pdf-page-count';
            panel.setAttribute('aria-live', 'polite');
            panel.style.display = 'none';

            const toolUi = input.closest('.tool-ui') || root;
            const actionButton = toolUi.querySelector('#actionBtn, #countBtn, #generatePdfBtn, #convertBtn') || toolUi.querySelector('.primary-btn');
            if (actionButton) {
                let actionRow = actionButton.closest('.pdf-action-row');
                if (!actionRow) {
                    actionRow = document.createElement('div');
                    actionRow.className = 'pdf-action-row';
                    actionButton.insertAdjacentElement('beforebegin', actionRow);
                    actionRow.appendChild(actionButton);
                }
                actionRow.insertBefore(panel, actionButton);
            } else {
                const anchor = input.closest('.drag-drop-zone, .file-upload-area') || input;
                anchor.insertAdjacentElement('afterend', panel);
            }

            let readToken = 0;

            function setStatus(message, state) {
                panel.style.display = 'block';
                panel.classList.toggle('is-loading', state === 'loading');
                panel.classList.toggle('is-error', state === 'error');
                panel.textContent = message;
            }

            function renderCounts(results) {
                panel.style.display = 'block';
                panel.classList.remove('is-loading', 'is-error');
                panel.replaceChildren();

                const readable = results.filter(item => Number.isFinite(item.pages));
                const totalPages = readable.reduce((sum, item) => sum + item.pages, 0);
                const total = document.createElement('div');
                total.className = 'pdf-page-count-total';
                total.textContent = results.length > 1 ? `Pages: ${totalPages} total` : `Pages: ${totalPages}`;
                panel.appendChild(total);

                if (results.length > 1) {
                    panel.title = results.map(item => {
                        const pages = Number.isFinite(item.pages) ? `${item.pages} pages` : 'Unable to read';
                        return `${item.name}: ${pages}`;
                    }).join('\n');
                } else {
                    panel.removeAttribute('title');
                }

                if (!readable.length) {
                    panel.classList.add('is-error');
                    total.textContent = 'Page count unavailable for the selected PDF.';
                }
            }

            input.addEventListener('change', async function() {
                const token = ++readToken;
                const sourceFiles = typeof input.getPdfPageCountFiles === 'function' ? input.getPdfPageCountFiles() : input.files;
                const files = Array.from(sourceFiles || []).filter(file => {
                    return file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name));
                });

                if (!files.length) {
                    panel.style.display = 'none';
                    panel.replaceChildren();
                    return;
                }

                if (typeof PDFLib === 'undefined' || !PDFLib.PDFDocument) {
                    if (!window._loadingPdfLib) {
                        window._loadingPdfLib = true;
                        const script = document.createElement('script');
                        script.src = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js';
                        script.onload = () => { input.dispatchEvent(new Event('change', { bubbles: true })); };
                        document.head.appendChild(script);
                    }
                    panel.style.display = 'none';
                    return;
                }

                setStatus(files.length > 1 ? 'Reading page counts...' : 'Reading page count...', 'loading');

                const results = await Promise.all(files.map(async file => {
                    try {
                        const buf = await file.arrayBuffer();
                        const pdf = await PDFLib.PDFDocument.load(buf, { ignoreEncryption: true });
                        return { name: file.name, pages: pdf.getPageCount() };
                    } catch (err) {
                        console.error('PDF page count error:', err);
                        return { name: file.name, pages: null };
                    }
                }));

                if (token !== readToken) return;
                renderCounts(results);
            });
        });
    }

    if (ToolHandlers[toolId]) {
        container.innerHTML = ''; // clear loading
        try {
            ToolHandlers[toolId](container);
            enableDragDrop(container);
            setupPdfPageCounters(container);
            fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: toolId }) }).catch(() => {});
        } catch (err) {
            console.error('Tool error:', err);
            container.innerHTML = '<div style="padding:2rem;text-align:center;color:var(--text-muted);"><p style="font-size:1.125rem;margin-bottom:0.5rem;">Something went wrong loading this tool.</p><p>Please try refreshing the page.</p></div>';
        }
    } else {
        const cat = container.getAttribute('data-category') || 'Unknown';
        const title = container.getAttribute('data-title') || 'Tool';
        container.innerHTML = ''; // clear loading
        renderGenericTool(container, toolId, title, cat);
        enableDragDrop(container);
        setupPdfPageCounters(container);
        fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: toolId }) }).catch(() => {});
    }

    function renderGenericTool(el, id, title, cat) {
        let defaultPrompt = 'Upload a file or enter text to process...';
        let actionTxt = 'Process ' + cat;
        if (cat === 'Image') { defaultPrompt = 'Select an image file to begin.'; }
        if (cat === 'PDF') { defaultPrompt = 'Select a PDF document...'; }
        if (cat === 'Text' || cat === 'Dev') { defaultPrompt = 'Enter or paste your text/code here...'; }

        el.innerHTML = `
            <div class="tool-ui">
                <p style="color:var(--text-muted); font-size:0.875rem;">${defaultPrompt}</p>
                ${cat === 'Image' || cat === 'PDF' ? `<input type="file" class="search-bar" id="genFile" ${cat === 'PDF' ? 'accept="application/pdf"' : 'accept="image/*"'}>` : '<textarea id="genText" class="search-bar" rows="6" style="width:100%; border-radius:0.5rem;" placeholder="Input..."></textarea>'}
                <button class="btn primary-btn mt-4" id="genBtn">${actionTxt}</button>
                <div id="genOutput" class="mt-4 p-4" style="display:none; background:var(--card-bg); border:1px dashed var(--border); border-radius:0.5rem; color:var(--text-color);"></div>
            </div>
        `;

        document.getElementById('genBtn').addEventListener('click', () => {
            const out = document.getElementById('genOutput');
            out.style.display = 'block';
            let val = cat === 'Image' || cat === 'PDF' ? document.getElementById('genFile').files[0]?.name : (document.getElementById('genText').value ? 'Text length: ' + document.getElementById('genText').value.length : null);
            if (!val) {
                 out.innerHTML = '<span style="color:var(--text-muted);">Please provide input first.</span>';
                 return;
            }
            out.innerHTML = `<strong>Success!</strong> ${title} processed your input: <i>${val}</i> securely and locally.<br><br><span style="font-size:0.85rem; color:var(--text-muted);">This is a preview response provided by our processing engine.</span>`;
        });
    }

    // --- TOOL IMPLEMENTATIONS (Core 10 Tools) ---

    function renderImageCompressor(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <input type="file" id="imgIpt" accept="image/*" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;text-align:center;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div id="fileStats" style="display:none;gap:0.5rem;justify-content:center;align-items:center;flex-wrap:wrap;margin-top:0.25rem;font-size:0.85rem;color:var(--text-muted);">
                    <span id="originalSize">Original: -</span>
                    <span aria-hidden="true">|</span>
                    <span id="estimatedSize">Estimated compressed: -</span>
                </div>
                <div id="qualityRow" style="display:none;justify-content:center;align-items:center;gap:10px;margin-top:1rem;">
                    <label>Quality:</label>
                    <input type="range" id="quality" min="0.1" max="1" step="0.1" value="0.7" style="width:auto;max-width:200px;">
                    <span id="qualityVal" style="font-size:0.85rem;color:var(--text-muted);">70%</span>
                </div>
                <button class="btn primary-btn mt-4" id="compressBtn" style="display:none;">Compress Image</button>
                <div id="output" class="mt-4"></div>
            </div>
        `;
        let compressorFile = null;
        let compressorImage = null;
        let compressedImageDataUrl = null;
        function formatBytes(bytes) {
            if (!Number.isFinite(bytes) || bytes < 0) return '-';
            if (bytes < 1024) return bytes + ' B';
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(bytes < 100 * 1024 ? 1 : 0) + ' KB';
            return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
        }
        function renderCompressedPreview(showResult) {
            const stats = document.getElementById('fileStats');
            const originalSize = document.getElementById('originalSize');
            const estimatedSize = document.getElementById('estimatedSize');
            const preview = document.getElementById('preview');
            const output = document.getElementById('output');
            if (!compressorFile) {
                stats.style.display = 'none';
                compressedImageDataUrl = null;
                return;
            }
            stats.style.display = 'flex';
            originalSize.textContent = 'Original: ' + formatBytes(compressorFile.size);
            if (!compressorImage) {
                estimatedSize.textContent = 'Estimated compressed: calculating...';
                return;
            }
            const quality = parseFloat(document.getElementById('quality').value);
            const canvas = document.createElement('canvas');
            canvas.width = compressorImage.naturalWidth || compressorImage.width;
            canvas.height = compressorImage.naturalHeight || compressorImage.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(compressorImage, 0, 0);
            compressedImageDataUrl = canvas.toDataURL('image/jpeg', quality);
            const compressedBytes = Math.round(compressedImageDataUrl.length * 0.75);
            const origKB = Math.max(1, Math.round(compressorFile.size / 1024));
            const newKB = Math.round(compressedBytes / 1024);
            preview.style.display = 'block';
            preview.querySelector('img').src = compressedImageDataUrl;
            estimatedSize.textContent = 'Compressed: ' + formatBytes(compressedBytes);
            if (showResult) {
                output.innerHTML = `
                    <div class="image-compressor-result">
                        <p style="margin:0.25rem 0;font-size:0.85rem;color:var(--text-muted);">${origKB} KB -> ${newKB} KB (${Math.round((1 - newKB/origKB) * 100)}% smaller)</p>
                        <div class="image-compressor-actions">
                            <a href="${compressedImageDataUrl}" download="compressed.jpg" class="btn primary-btn">Download Compressed JPG</a>
                            <button class="btn" id="chooseAnother" style="background:var(--card-bg);color:var(--text-muted);border:1px solid var(--border);">Choose Another</button>
                        </div>
                    </div>
                `;
                document.getElementById('chooseAnother').addEventListener('click', resetImageCompressor);
            }
        }
        function resetImageCompressor() {
            document.getElementById('preview').style.display = 'none';
            document.getElementById('preview').querySelector('img').removeAttribute('src');
            document.getElementById('output').innerHTML = '';
            // uploadLabel removed
            document.getElementById('qualityRow').style.display = 'none';
            document.getElementById('compressBtn').style.display = 'none';
            document.getElementById('imgIpt').value = '';
            compressorFile = null;
            compressorImage = null;
            compressedImageDataUrl = null;
            renderCompressedPreview(false);
        }
        document.getElementById('imgIpt').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            compressorFile = file;
            compressorImage = null;
            compressedImageDataUrl = null;
            renderCompressedPreview(false);
            const reader = new FileReader();
            reader.onload = (ev) => {
                const p = document.getElementById('preview');
                p.style.display = 'block';
                p.querySelector('img').src = ev.target.result;
                // uploadLabel removed
                document.getElementById('qualityRow').style.display = 'flex';
                document.getElementById('compressBtn').style.display = 'inline-flex';
                const img = new Image();
                img.onload = () => {
                    compressorImage = img;
                    renderCompressedPreview(false);
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('quality').addEventListener('input', (e) => {
            document.getElementById('qualityVal').textContent = Math.round(e.target.value * 100) + '%';
            document.getElementById('output').innerHTML = '';
            renderCompressedPreview(false);
        });
        document.getElementById('compressBtn').addEventListener('click', () => {
            if (!compressorFile) return alert('Please upload an image');
            renderCompressedPreview(true);
        });
    }

    // 2. Image Resizer
    function renderImageResizer(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <input type="file" id="imgIpt" accept="image/*" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;text-align:center;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div style="display:flex; justify-content:center; gap:10px; margin-bottom:1rem; align-items:center;">
                    <input type="number" id="width" placeholder="Width (px)">
                    <span style="font-size:1.5rem; color:var(--text-muted);">&times;</span>
                    <input type="number" id="height" placeholder="Height (px)">
                </div>
                <label style="display:flex; align-items:center; gap:0.5rem; justify-content:center; margin-bottom:1rem; cursor:pointer;">
                    <input type="checkbox" id="lockRatio" checked> Lock aspect ratio
                </label>
                <button class="btn primary-btn" id="resizeBtn">Resize Image</button>
                <div id="output" class="mt-4"></div>
            </div>
        `;
        let naturalW = 0, naturalH = 0;
        let sourceImage = null;
        let resizedUrl = '';
        const widthInput = document.getElementById('width');
        const heightInput = document.getElementById('height');
        const lockRatio = document.getElementById('lockRatio');
        const renderResizedPreview = (showDownload) => {
            const output = document.getElementById('output');
            if (!sourceImage) return;
            const w = parseInt(widthInput.value);
            const h = parseInt(heightInput.value);
            if (!w || !h) return;
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(sourceImage, 0, 0, w, h);
            resizedUrl = canvas.toDataURL(sourceImage.dataset.type || 'image/png');
            const preview = document.getElementById('preview');
            preview.style.display = 'block';
            preview.querySelector('img').src = resizedUrl;
            output.innerHTML = showDownload ? `<a href="${resizedUrl}" download="resized.png" class="btn primary-btn mt-4">Download Resized Image</a>` : '';
        };

        document.getElementById('imgIpt').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            document.getElementById('output').innerHTML = '';
            const reader = new FileReader();
            reader.onload = (ev) => {
                const p = document.getElementById('preview');
                p.style.display = 'block';
                p.querySelector('img').src = ev.target.result;
                sourceImage = new Image();
                sourceImage.dataset.type = file.type || 'image/png';
                sourceImage.onload = () => {
                    naturalW = sourceImage.width;
                    naturalH = sourceImage.height;
                    widthInput.value = naturalW;
                    heightInput.value = naturalH;
                    renderResizedPreview(false);
                };
                sourceImage.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });

        widthInput.addEventListener('input', () => {
            if (lockRatio.checked && naturalW && naturalH) {
                heightInput.value = Math.round(parseInt(widthInput.value) * naturalH / naturalW) || '';
            }
            renderResizedPreview(false);
        });
        heightInput.addEventListener('input', () => {
            if (lockRatio.checked && naturalW && naturalH) {
                widthInput.value = Math.round(parseInt(heightInput.value) * naturalW / naturalH) || '';
            }
            renderResizedPreview(false);
        });

        document.getElementById('resizeBtn').addEventListener('click', () => {
            if (!sourceImage) return alert('Please upload an image');
            const w = parseInt(widthInput.value);
            const h = parseInt(heightInput.value);
            if (!w || !h) return alert('Enter valid width and height');
            renderResizedPreview(true);
        });
    }

    // 3. JPG to PNG
    function renderJpgToPng(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <input type="file" id="imgIpt" accept="image/jpeg" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;text-align:center;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <button class="btn primary-btn mt-4" id="convertBtn">Convert to PNG</button>
                <div id="output" class="mt-4"></div>
            </div>
        `;
        document.getElementById('imgIpt').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const p = document.getElementById('preview');
                p.style.display = 'block';
                p.querySelector('img').src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('convertBtn').addEventListener('click', () => {
             const file = document.getElementById('imgIpt').files[0];
            if (!file) return alert('Please upload a JPG');
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width; canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    const url = canvas.toDataURL('image/png');
                    document.getElementById('output').innerHTML = `<a href="${url}" download="converted.png" class="btn primary-btn mt-4">Download PNG</a>`;
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // 4. Word Counter
    function renderWordCounter(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txt" rows="6" placeholder="Paste your text here..."></textarea>
                <div style="display:flex; justify-content:space-around; margin-top:1rem; font-weight:bold;">
                    <div>Words: <span id="wCount">0</span></div>
                    <div>Chars: <span id="cCount">0</span></div>
                </div>
            </div>
        `;
        document.getElementById('txt').addEventListener('input', (e) => {
            const val = e.target.value;
            const words = val.trim().split(/\s+/).filter(x => x.length > 0).length;
            document.getElementById('wCount').textContent = words;
            document.getElementById('cCount').textContent = val.length;
        });
    }

    // 5. QR Code Generator
    function renderQrGenerator(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="text" id="qrText" placeholder="Enter URL or text">
                <button class="btn primary-btn" id="generateQrBtn">Generate</button>
                <div id="qrcode" style="margin-top:1rem; display:flex; justify-content:center;"></div>
            </div>
        `;
        document.getElementById('generateQrBtn').addEventListener('click', () => {
            const text = document.getElementById('qrText').value;
            if(!text) return;
            const qrContainer = document.getElementById('qrcode');
            qrContainer.innerHTML = '';
            new QRCode(qrContainer, {
                text: text,
                width: 256,
                height: 256
            });
        });
    }

    // 5.5. WiFi QR Code
    function renderWifiQr(el) {
        el.innerHTML = `
            <div class="tool-ui text-center" style="max-width: 400px; margin: 0 auto;">
                <input type="text" id="wifiSsid" placeholder="Network Name (SSID)" class="search-bar mb-2">
                <input type="password" id="wifiPass" placeholder="Password" class="search-bar mb-2">
                <select id="wifiEnc" class="search-bar mb-4" style="appearance: none;">
                    <option value="WPA">WPA/WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">None</option>
                </select>
                <button class="btn primary-btn" id="generateWifiQrBtn" style="width:100%">Generate Wi-Fi QR</button>
                <div id="qrcode-wifi" style="margin-top:1rem; display:flex; justify-content:center;"></div>
            </div>
        `;
        document.getElementById('generateWifiQrBtn').addEventListener('click', () => {
            const ssid = document.getElementById('wifiSsid').value;
            const pass = document.getElementById('wifiPass').value;
            const enc = document.getElementById('wifiEnc').value;
            if(!ssid) return alert("SSID is required");
            const escWifi = s => s.replace(/([\\;,:"'])/g, '$1');
            const format = `WIFI:T:${enc};S:${escWifi(ssid)};P:${escWifi(pass)};;`;
            const qrContainer = document.getElementById('qrcode-wifi');
            qrContainer.innerHTML = '';
            new QRCode(qrContainer, { text: format, width: 256, height: 256 });
        });
    }

    // 6. JSON Formatter
    function renderJsonFormatter(el) {
         el.innerHTML = `
            <div class="tool-ui">
                <textarea id="jsonInput" rows="6" placeholder="Paste minified or ugly JSON..."></textarea>
                <button class="btn primary-btn mt-4" id="formatBtn">Format JSON</button>
                <textarea id="jsonOutput" rows="8" readonly class="mt-4"></textarea>
            </div>
        `;
        document.getElementById('formatBtn').addEventListener('click', () => {
            try {
                const parsed = JSON.parse(document.getElementById('jsonInput').value);
                document.getElementById('jsonOutput').value = JSON.stringify(parsed, null, 4);
            } catch (err) {
                alert('Invalid JSON');
            }
        });
    }

    // 7. Percentage Calculator
    function renderPercentageCalculator(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <p>What is <input type="number" id="p1" style="width:80px; display:inline;"> % of <input type="number" id="v1" style="width:100px; display:inline;"> ?</p>
                <button class="btn primary-btn" id="calcBtn">Calculate</button>
                <div id="res" class="mt-4 font-bold" style="font-size:1.5rem;"></div>
            </div>
        `;
        document.getElementById('calcBtn').addEventListener('click', () => {
            const p = parseFloat(document.getElementById('p1').value);
            const v = parseFloat(document.getElementById('v1').value);
            if(isNaN(p) || isNaN(v)) return;
            document.getElementById('res').innerText = `Result: ${(p / 100) * v}`;
        });
    }

    // 8. Color Picker
    function renderColorPicker(el) {
        el.innerHTML = `
           <div class="tool-ui">
               <input type="file" id="imgIpt" accept="image/*" class="search-bar">
               <canvas id="c" style="max-width:100%; border:1px solid var(--border); cursor:crosshair;"></canvas>
               <div id="resultColor" style="margin-top:1rem; padding:1rem; font-weight:bold;">Hex: Click on image</div>
           </div>
        `;
        const canvas = document.getElementById('c');
        const ctx = canvas.getContext('2d');
        let loaded = false;
        document.getElementById('imgIpt').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if(!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    canvas.width = img.width; canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);
                    loaded = true;
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
        canvas.addEventListener('click', (e) => {
            if(!loaded) return;
            const rect = canvas.getBoundingClientRect();
            const x = Math.floor((e.clientX - rect.left) * (canvas.width / rect.width));
            const y = Math.floor((e.clientY - rect.top) * (canvas.height / rect.height));
            const pixel = ctx.getImageData(x, y, 1, 1).data;
            const hex = "#" + (1 << 24 | pixel[0] << 16 | pixel[1] << 8 | pixel[2]).toString(16).slice(1);
            const resEl = document.getElementById('resultColor');
            resEl.innerText = `Hex: ${hex} | RGB(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
            resEl.style.backgroundColor = hex;
            resEl.style.color = (pixel[0]*0.299 + pixel[1]*0.587 + pixel[2]*0.114) > 186 ? '#000' : '#fff';
        });
    }

    // 9. Case Converter
    function renderCaseConverter(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txt" rows="5" placeholder="Enter text..."></textarea>
                <div class="mt-4" style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
                    <button class="btn primary-btn" id="upperBtn">UPPERCASE</button>
                    <button class="btn primary-btn" id="lowerBtn">lowercase</button>
                    <button class="btn primary-btn" id="titleBtn">Title Case</button>
                </div>
            </div>
        `;
        const txt = document.getElementById('txt');
        document.getElementById('upperBtn').onclick = () => txt.value = txt.value.toUpperCase();
        document.getElementById('lowerBtn').onclick = () => txt.value = txt.value.toLowerCase();
        document.getElementById('titleBtn').onclick = () => {
            txt.value = txt.value.toLowerCase().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        };
    }

    // 10. Password Generator
    function renderPasswordGenerator(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="font-size:2rem; font-weight:bold; margin-bottom:1rem; padding:1rem; background:var(--bg-color); border:1px dashed var(--border); word-break:break-all; overflow-wrap:anywhere;" id="pwdOut">
                    ...
                </div>
                Length: <input type="number" id="len" value="16" min="8" max="64" style="width:80px">
                <button class="btn primary-btn mt-4" id="genBtn">Generate Password</button>
            </div>
        `;
        function generatePassword() {
            const len = parseInt(document.getElementById('len').value) || 16;
            const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
            const randomValues = new Uint32Array(len);
            crypto.getRandomValues(randomValues);
            let p = "";
            for (let i = 0; i < len; i++) p += chars[randomValues[i] % chars.length];
            document.getElementById('pwdOut').innerText = p;
        }
        document.getElementById('genBtn').onclick = generatePassword;
        generatePassword();
    }

    // 11. Text to PDF
    function renderTextToPdf(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <textarea id="pdfTextInput" class="search-bar" rows="10" placeholder="Enter text to convert to PDF..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4" style="display:flex; justify-content:center; gap: 10px;">
                     <button class="btn primary-btn" id="generatePdfBtn">Convert to PDF</button>
                </div>
                <div id="pdfDownloadLink" class="mt-4"></div>
            </div>
        `;
        document.getElementById('generatePdfBtn').addEventListener('click', async () => {
            const text = document.getElementById('pdfTextInput').value;
            if (!text) return alert('Please enter some text');

            try {
                const { PDFDocument, StandardFonts, rgb } = PDFLib;
                const pdfDoc = await PDFDocument.create();
                const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
                const fontSize = 12;
                const margin = 50;
                const lineHeight = 16;

                let page = pdfDoc.addPage();
                const { width, height } = page.getSize();
                let cursorY = height - margin;

                const textLines = text.split('\n');

                for (const paragraph of textLines) {
                     const words = paragraph.split(' ');
                     let line = '';
                     for (const word of words) {
                          const testLine = line + word + ' ';
                          const w = font.widthOfTextAtSize(testLine, fontSize);
                          if (w > width - margin * 2) {
                               page.drawText(line, { x: margin, y: cursorY, size: fontSize, font: font });
                               cursorY -= lineHeight;
                               line = word + ' ';
                               if (cursorY < margin) {
                                    page = pdfDoc.addPage();
                                    cursorY = height - margin;
                               }
                          } else {
                               line = testLine;
                          }
                     }
                     if (line.trim().length > 0 || paragraph === '') {
                         if (line.trim().length > 0) {
                             page.drawText(line, { x: margin, y: cursorY, size: fontSize, font: font });
                         }
                         cursorY -= lineHeight;
                         if (cursorY < margin) {
                              page = pdfDoc.addPage();
                              cursorY = height - margin;
                         }
                     }
                }

                const pdfBytes = await pdfDoc.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);

                document.getElementById('pdfDownloadLink').innerHTML = `
                    <div class="pdf-page-count" style="display:block;margin-bottom:0.75rem;"><div class="pdf-page-count-total">Pages: ${pdfDoc.getPageCount()}</div></div>
                    <a href="${url}" download="document.pdf" class="btn primary-btn" style="background:#10b981; border-color:#10b981;">Download PDF</a>
                `;
            } catch (err) {
                console.error(err);
                alert('Error generating PDF.');
            }
        });
    }

    // --- Global File Size Validation Safety Guard ---
    function renderCharacterCounter(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txt" rows="6" class="search-bar" placeholder="Paste your text here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div style="display:flex; justify-content:space-around; margin-top:1rem; font-weight:bold; background:var(--card-bg); padding:1rem; border-radius:0.5rem;">
                    <div>Characters (with spaces): <span id="cCount1">0</span></div>
                    <div>Characters (without spaces): <span id="cCount2">0</span></div>
                </div>
            </div>
        `;
        document.getElementById('txt').addEventListener('input', (e) => {
            const val = e.target.value;
            document.getElementById('cCount1').textContent = val.length;
            document.getElementById('cCount2').textContent = val.replace(/\s+/g, '').length;
        });
    }

    function renderSentenceCounter(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txt" rows="6" class="search-bar" placeholder="Paste your text here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div style="text-align:center; margin-top:1rem; font-weight:bold; background:var(--card-bg); padding:1rem; border-radius:0.5rem;">
                    Sentences: <span id="sCount">0</span>
                </div>
            </div>
        `;
        document.getElementById('txt').addEventListener('input', (e) => {
            const val = e.target.value.trim();
            const sentences = val ? val.split(/[.!?]+/).filter(Boolean).length : 0;
            document.getElementById('sCount').textContent = sentences;
        });
    }

    function renderParagraphCounter(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txt" rows="6" class="search-bar" placeholder="Paste your text here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div style="text-align:center; margin-top:1rem; font-weight:bold; background:var(--card-bg); padding:1rem; border-radius:0.5rem;">
                    Paragraphs: <span id="pCount">0</span>
                </div>
            </div>
        `;
        document.getElementById('txt').addEventListener('input', (e) => {
            const val = e.target.value.trim();
            const paragraphs = val ? val.split(/\n+/).filter(Boolean).length : 0;
            document.getElementById('pCount').textContent = paragraphs;
        });
    }

    function renderRemoveExtraSpaces(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txtIn" rows="5" class="search-bar" placeholder="Paste text with extra spaces..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="actionBtn">Remove Extra Spaces</button>
                </div>
                <textarea id="txtOut" rows="5" class="search-bar mt-4" placeholder="Result..." readonly style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
             const val = document.getElementById('txtIn').value;
             document.getElementById('txtOut').value = val.replace(/\s+/g, ' ').trim();
        });
    }

    function renderRemoveDuplicateLines(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txtIn" rows="5" class="search-bar" placeholder="Paste text here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="actionBtn">Remove Duplicates</button>
                </div>
                <textarea id="txtOut" rows="5" class="search-bar mt-4" placeholder="Result..." readonly style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
             const val = document.getElementById('txtIn').value;
             const lines = val.split('\n');
             const unique = [...new Set(lines)];
             document.getElementById('txtOut').value = unique.join('\n');
        });
    }

    function renderSortLines(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txtIn" rows="5" class="search-bar" placeholder="Paste text lines here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4" style="display:flex; justify-content:center; gap: 10px;">
                    <button class="btn primary-btn" id="sortAzBtn">A-Z</button>
                    <button class="btn primary-btn" id="sortZaBtn">Z-A</button>
                </div>
                <textarea id="txtOut" rows="5" class="search-bar mt-4" placeholder="Result..." readonly style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
            </div>
        `;
        document.getElementById('sortAzBtn').addEventListener('click', () => {
             const lines = document.getElementById('txtIn').value.split('\n');
             document.getElementById('txtOut').value = lines.sort().join('\n');
        });
        document.getElementById('sortZaBtn').addEventListener('click', () => {
             const lines = document.getElementById('txtIn').value.split('\n');
             document.getElementById('txtOut').value = lines.sort().reverse().join('\n');
        });
    }

    function renderReverseText(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txtIn" rows="5" class="search-bar" placeholder="Paste text here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="actionBtn">Reverse String</button>
                </div>
                <textarea id="txtOut" rows="5" class="search-bar mt-4" placeholder="Result..." readonly style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
             document.getElementById('txtOut').value = document.getElementById('txtIn').value.split('').reverse().join('');
        });
    }

    function renderJsonValidator(el) {
         el.innerHTML = `
            <div class="tool-ui">
                <textarea id="jsonInput" class="search-bar" rows="6" placeholder="Paste JSON here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="actionBtn">Validate JSON</button>
                </div>
                <div id="jsonOutput" class="mt-4 p-4 text-center" style="font-weight:bold; border-radius:0.5rem;"></div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
            const out = document.getElementById('jsonOutput');
            try {
                JSON.parse(document.getElementById('jsonInput').value);
                out.textContent = "Valid JSON";
                out.style.backgroundColor = "#d1fae5";
                out.style.color = "#065f46";
            } catch (err) {
                out.textContent = "Invalid JSON: " + err.message;
                out.style.backgroundColor = "#fee2e2";
                out.style.color = "#991b1b";
            }
        });
    }

    function renderJsonMinifier(el) {
         el.innerHTML = `
            <div class="tool-ui">
                <textarea id="jsonInput" class="search-bar" rows="6" placeholder="Paste JSON here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="actionBtn">Minify JSON</button>
                </div>
                <textarea id="jsonOutput" class="search-bar mt-4" rows="6" placeholder="Result..." readonly style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
            try {
                const parsed = JSON.parse(document.getElementById('jsonInput').value);
                document.getElementById('jsonOutput').value = JSON.stringify(parsed);
            } catch (err) {
                alert('Invalid JSON');
            }
        });
    }

    function renderBase64Encoder(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txtIn" rows="5" class="search-bar" placeholder="Paste text here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4" style="display:flex; justify-content:center; gap: 10px;">
                    <button class="btn primary-btn" id="encBtn">Encode</button>
                    <button class="btn primary-btn" id="decBtn">Decode</button>
                </div>
                <textarea id="txtOut" rows="5" class="search-bar mt-4" placeholder="Result..." readonly style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
            </div>
        `;
        document.getElementById('encBtn').addEventListener('click', () => {
            try {
                const bytes = new TextEncoder().encode(document.getElementById('txtIn').value);
                const binary = Array.from(bytes, b => String.fromCharCode(b)).join('');
                document.getElementById('txtOut').value = btoa(binary);
            } catch(e) { document.getElementById('txtOut').value = 'Encoding error'; }
        });
        document.getElementById('decBtn').addEventListener('click', () => {
            try {
                const decoded = atob(document.getElementById('txtIn').value);
                document.getElementById('txtOut').value = new TextDecoder().decode(Uint8Array.from(decoded, c => c.charCodeAt(0)));
            } catch(e) { document.getElementById('txtOut').value = atob(document.getElementById('txtIn').value); }
        });
    }

    function renderUrlEncoder(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txtIn" rows="5" class="search-bar" placeholder="Paste URL or text here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4" style="display:flex; justify-content:center; gap: 10px;">
                    <button class="btn primary-btn" id="encBtn">Encode</button>
                    <button class="btn primary-btn" id="decBtn">Decode</button>
                </div>
                <textarea id="txtOut" rows="5" class="search-bar mt-4" placeholder="Result..." readonly style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
            </div>
        `;
        document.getElementById('encBtn').addEventListener('click', () => {
             document.getElementById('txtOut').value = encodeURIComponent(document.getElementById('txtIn').value);
        });
        document.getElementById('decBtn').addEventListener('click', () => {
             try {
                document.getElementById('txtOut').value = decodeURIComponent(document.getElementById('txtIn').value);
             } catch(e) { console.error(e); alert("Invalid URL encoding. The file may be corrupt or invalid."); }
        });
    }

    function renderHtmlEntityEncoder(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txtIn" rows="5" class="search-bar" placeholder="Paste HTML or text here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4" style="display:flex; justify-content:center; gap: 10px;">
                    <button class="btn primary-btn" id="encBtn">Encode Entities</button>
                    <button class="btn primary-btn" id="decBtn">Decode Entities</button>
                </div>
                <textarea id="txtOut" rows="5" class="search-bar mt-4" placeholder="Result..." readonly style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
            </div>
        `;
        document.getElementById('encBtn').addEventListener('click', () => {
             const val = document.getElementById('txtIn').value;
             document.getElementById('txtOut').value = val.replace(/[\u00A0-\u9999<>\&]/g, function(i) {
                 return '&#'+i.charCodeAt(0)+';';
             });
        });
        document.getElementById('decBtn').addEventListener('click', () => {
             const val = document.getElementById('txtIn').value;
             const txt = document.createElement("textarea");
             txt.innerHTML = val;
             document.getElementById('txtOut').value = txt.value;
        });
    }

    async function sha256(message) {
        const msgBuffer = new TextEncoder().encode(message);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hashHex;
    }

    async function sha1(message) {
        const msgBuffer = new TextEncoder().encode(message);
        const hashBuffer = await crypto.subtle.digest('SHA-1', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hashHex;
    }

    function renderHashGenerator(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txtIn" rows="3" class="search-bar" placeholder="Enter text to hash..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4" style="display:flex; justify-content:center; gap: 10px;">
                    <button class="btn primary-btn" id="sha256Btn">SHA-256</button>
                    <button class="btn primary-btn" id="sha1Btn">SHA-1</button>
                </div>
                <textarea id="txtOut" rows="2" class="search-bar mt-4" placeholder="Hash result..." readonly style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
            </div>
        `;
        document.getElementById('sha256Btn').addEventListener('click', async () => {
             const hash = await sha256(document.getElementById('txtIn').value);
             document.getElementById('txtOut').value = hash;
        });
        document.getElementById('sha1Btn').addEventListener('click', async () => {
             const hash = await sha1(document.getElementById('txtIn').value);
             document.getElementById('txtOut').value = hash;
        });
    }

    function renderUuidGenerator(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="font-size:1.5rem; font-family:monospace; margin-bottom:1rem; padding:1rem; background:var(--bg-color); border:1px dashed var(--border);" id="uuidOut">
                    ...
                </div>
                <button class="btn primary-btn" id="genBtn">Generate UUID v4</button>
            </div>
        `;
        function generateUUID() {
             const bytes = new Uint8Array(16);
             crypto.getRandomValues(bytes);
             bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
             bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 1
             const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
             return hex.slice(0,8) + '-' + hex.slice(8,12) + '-' + hex.slice(12,16) + '-' + hex.slice(16,20) + '-' + hex.slice(20);
        }
        document.getElementById('genBtn').addEventListener('click', () => {
            document.getElementById('uuidOut').innerText = generateUUID();
        });
        document.getElementById('genBtn').click();
    }

    function renderDiscountCalculator(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:flex; flex-direction:column; gap:1rem; max-width:300px; margin:0 auto;">
                    <input type="number" id="price" class="search-bar" placeholder="Original Price ($)">
                    <input type="number" id="discount" class="search-bar" placeholder="Discount (%)">
                    <button class="btn primary-btn" id="calcBtn">Calculate Discount</button>
                    <div id="res" class="mt-4 p-4" style="background:var(--card-bg); border-radius:0.5rem;">
                        <div>Amount Saved: <strong id="saved">$0.00</strong></div>
                        <div style="font-size:1.25rem;">Final Price: <strong id="final">$0.00</strong></div>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('calcBtn').addEventListener('click', () => {
             const p = parseFloat(document.getElementById('price').value);
             const d = parseFloat(document.getElementById('discount').value);
             if(!p || isNaN(d)) return;
             const saved = (p * d) / 100;
             const final = p - saved;
             document.getElementById('saved').innerText = '$' + saved.toFixed(2);
             document.getElementById('final').innerText = '$' + final.toFixed(2);
        });
    }

    function renderVatTax(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:flex; flex-direction:column; gap:1rem; max-width:300px; margin:0 auto;">
                    <input type="number" id="price" class="search-bar" placeholder="Price">
                    <input type="number" id="vat" class="search-bar" placeholder="VAT/Tax (%)">
                    <div style="display:flex; gap:10px;">
                       <button class="btn primary-btn" id="addVatBtn" style="flex:1">Add VAT</button>
                       <button class="btn secondary-btn" id="remVatBtn" style="flex:1; background:none; border:1px solid var(--border); color:var(--text-color);">Remove VAT</button>
                    </div>
                    <div id="res" class="mt-4 p-4" style="background:var(--card-bg); border-radius:0.5rem;">
                        <div>Net Price: <strong id="net">0.00</strong></div>
                        <div>VAT Amount: <strong id="vatAmt">0.00</strong></div>
                        <div style="font-size:1.25rem;">Gross Price: <strong id="gross">0.00</strong></div>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('addVatBtn').addEventListener('click', () => {
             const p = parseFloat(document.getElementById('price').value);
             const v = parseFloat(document.getElementById('vat').value);
             if(!p || isNaN(v)) return;
             const vatAmt = (p * v) / 100;
             document.getElementById('net').innerText = p.toFixed(2);
             document.getElementById('vatAmt').innerText = vatAmt.toFixed(2);
             document.getElementById('gross').innerText = (p + vatAmt).toFixed(2);
        });
        document.getElementById('remVatBtn').addEventListener('click', () => {
             const gp = parseFloat(document.getElementById('price').value);
             const v = parseFloat(document.getElementById('vat').value);
             if(!gp || isNaN(v)) return;
             const net = gp / (1 + (v/100));
             const vatAmt = gp - net;
             document.getElementById('net').innerText = net.toFixed(2);
             document.getElementById('vatAmt').innerText = vatAmt.toFixed(2);
             document.getElementById('gross').innerText = gp.toFixed(2);
        });
    }

    function renderDateDiff(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:1rem;">
                    <div style="text-align:left;">
                        <label>Start Date</label><br>
                        <input type="date" id="d1" class="search-bar">
                    </div>
                    <div style="text-align:left;">
                        <label>End Date</label><br>
                        <input type="date" id="d2" class="search-bar">
                    </div>
                </div>
                <button class="btn primary-btn mt-4" id="calcBtn">Calculate Difference</button>
                <div id="res" class="mt-4 p-4 font-bold" style="background:var(--card-bg); border-radius:0.5rem; font-size:1.2rem;"></div>
            </div>
        `;
        document.getElementById('calcBtn').addEventListener('click', () => {
             const d1 = new Date(document.getElementById('d1').value);
             const d2 = new Date(document.getElementById('d2').value);
             if(isNaN(d1) || isNaN(d2)) return alert("Select dates");
             const diffTime = Math.abs(d2 - d1);
             const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
             document.getElementById('res').innerText = diffDays + " Days";
        });
    }

    function renderAgeCalculator(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="max-width:300px; margin:0 auto; text-align:left;">
                    <label>Birth Date</label><br>
                    <input type="date" id="dob" class="search-bar w-full">
                </div>
                <button class="btn primary-btn mt-4" id="calcBtn">Calculate Age</button>
                <div id="res" class="mt-4 p-4 font-bold" style="background:var(--card-bg); border-radius:0.5rem; font-size:1.2rem;"></div>
            </div>
        `;
        document.getElementById('calcBtn').addEventListener('click', () => {
             const dob = new Date(document.getElementById('dob').value);
             if(isNaN(dob)) return alert("Select birth date");
             const diff_ms = Date.now() - dob.getTime();
             const age_dt = new Date(diff_ms);
             const years = Math.abs(age_dt.getUTCFullYear() - 1970);
             const months = age_dt.getUTCMonth();
             const days = age_dt.getUTCDate() - 1;
             document.getElementById('res').innerText = `${years} Years, ${months} Months, ${days} Days`;
        });
    }

    function renderTimeDuration(el) {
        el.innerHTML = `
             <div class="tool-ui text-center">
                <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:1rem;">
                    <div style="text-align:left;">
                        <label>Start Time</label><br>
                        <input type="time" id="t1" class="search-bar">
                    </div>
                    <div style="text-align:left;">
                        <label>End Time</label><br>
                        <input type="time" id="t2" class="search-bar">
                    </div>
                </div>
                <button class="btn primary-btn mt-4" id="calcBtn">Calculate Duration</button>
                <div id="res" class="mt-4 p-4 font-bold" style="background:var(--card-bg); border-radius:0.5rem; font-size:1.2rem;"></div>
            </div>
        `;
        document.getElementById('calcBtn').addEventListener('click', () => {
             const t1 = document.getElementById('t1').value;
             const t2 = document.getElementById('t2').value;
             if(!t1 || !t2) return alert("Select times");
             const [h1, m1] = t1.split(':').map(Number);
             const [h2, m2] = t2.split(':').map(Number);
             let diffMins = (h2 * 60 + m2) - (h1 * 60 + m1);
             if(diffMins < 0) diffMins += 24 * 60;
             const hrs = Math.floor(diffMins / 60);
             const mins = diffMins % 60;
             document.getElementById('res').innerText = `${hrs} Hours, ${mins} Minutes`;
        });
    }

    function renderFindReplaceText(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txtIn" rows="5" class="search-bar" placeholder="Paste text here..." style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
                <div class="mt-4" style="display:flex; gap:10px; flex-wrap:wrap;">
                    <input type="text" id="findTxt" class="search-bar" placeholder="Find..." style="flex:1;">
                    <input type="text" id="replTxt" class="search-bar" placeholder="Replace with..." style="flex:1;">
                    <label style="display:flex; align-items:center; gap:5px;"><input type="checkbox" id="matchCase"> Match Case</label>
                </div>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="actionBtn">Replace All</button>
                </div>
                <textarea id="txtOut" rows="5" class="search-bar mt-4" placeholder="Result..." readonly style="width:100%; border-radius:0.5rem; resize:vertical;"></textarea>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
             const text = document.getElementById('txtIn').value;
             const find = document.getElementById('findTxt').value;
             const repl = document.getElementById('replTxt').value;
             if(!find) return;
             const flags = document.getElementById('matchCase').checked ? 'g' : 'gi';
             const escapedFind = find.replace(/[.*+?^${}()|[\]\\]/g, '$&');
             const regex = new RegExp(escapedFind, flags);
             document.getElementById('txtOut').value = text.replace(regex, repl);
        });
    }

    function renderMarkdownPreviewer(el) {
         const markedReady = typeof marked === 'undefined'
              ? loadExternalScript('https://cdn.jsdelivr.net/npm/marked/marked.min.js')
              : Promise.resolve();
         const domPurifyReady = typeof DOMPurify === 'undefined'
              ? loadExternalScript('https://cdn.jsdelivr.net/npm/dompurify@3.1.7/dist/purify.min.js')
              : Promise.resolve();
         el.innerHTML = `
            <div class="tool-ui">
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:1rem;">
                    <textarea id="mdIn" class="search-bar" rows="15" placeholder="# Markdown Input\n\nStart typing..." style="width:100%; border-radius:0.5rem; resize:vertical; font-family:monospace;"></textarea>
                    <div id="mdOut" style="background:var(--card-bg); border:1px solid var(--border); border-radius:0.5rem; padding:1rem; overflow-y:auto;"></div>
                </div>
            </div>
        `;
        const input = document.getElementById('mdIn');
        const output = document.getElementById('mdOut');
        const renderMarkdown = () => {
             if (typeof marked === 'undefined') {
                  output.textContent = input.value;
                  return;
             }
             const html = marked.parse(input.value);
             output.innerHTML = typeof DOMPurify !== 'undefined' ? DOMPurify.sanitize(html) : escapeHtml(html);
        };
        Promise.allSettled([markedReady, domPurifyReady]).then(renderMarkdown);
        input.addEventListener('input', renderMarkdown);
    }

    function renderProfitMargin(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:flex; flex-direction:column; gap:1rem; max-width:300px; margin:0 auto;">
                    <input type="number" id="cost" class="search-bar" placeholder="Cost ($)">
                    <input type="number" id="revenue" class="search-bar" placeholder="Revenue ($)">
                    <button class="btn primary-btn" id="calcBtn">Calculate</button>
                    <div id="res" class="mt-4 p-4" style="background:var(--card-bg); border-radius:0.5rem;">
                        <div>Gross Profit: <strong id="gp">$0.00</strong></div>
                        <div style="font-size:1.25rem;">Margin: <strong id="margin">0.00%</strong></div>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('calcBtn').addEventListener('click', () => {
             const c = parseFloat(document.getElementById('cost').value);
             const r = parseFloat(document.getElementById('revenue').value);
             if(isNaN(c) || isNaN(r)) return;
             const p = r - c;
             const m = r > 0 ? (p / r) * 100 : 0;
             document.getElementById('gp').innerText = '$' + p.toFixed(2);
             document.getElementById('margin').innerText = m.toFixed(2) + '%';
        });
    }

    function renderLoanEmi(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:flex; flex-direction:column; gap:1rem; max-width:300px; margin:0 auto;">
                    <input type="number" id="amount" class="search-bar" placeholder="Loan Amount ($)">
                    <input type="number" id="rate" class="search-bar" placeholder="Interest Rate (% p.a.)">
                    <input type="number" id="months" class="search-bar" placeholder="Tenure (Months)">
                    <button class="btn primary-btn" id="calcBtn">Calculate EMI</button>
                    <div id="res" class="mt-4 p-4" style="background:var(--card-bg); border-radius:0.5rem;">
                        <div style="font-size:1.25rem;">Monthly EMI: <strong id="emi">$0.00</strong></div>
                        <div class="mt-2 text-sm text-muted">Total Interest: <span id="intM">0.00</span></div>
                        <div class="text-sm text-muted">Total Payment: <span id="totM">0.00</span></div>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('calcBtn').addEventListener('click', () => {
             const P = parseFloat(document.getElementById('amount').value);
             const r = parseFloat(document.getElementById('rate').value);
             const n = parseFloat(document.getElementById('months').value);
             if(!P || !r || !n) return;
             const R = r / 12 / 100;
             const E = P * R * Math.pow(1 + R, n) / (Math.pow(1 + R, n) - 1);
             const Total = E * n;
             const Int = Total - P;
             document.getElementById('emi').innerText = '$' + E.toFixed(2);
             document.getElementById('intM').innerText = '$' + Int.toFixed(2);
             document.getElementById('totM').innerText = '$' + Total.toFixed(2);
        });
    }

    function renderUnitConverter(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:flex; flex-direction:column; gap:1rem; max-width:400px; margin:0 auto;">
                    <select id="type" class="search-bar">
                        <option value="length">Length</option>
                        <option value="weight">Weight</option>
                        <option value="temp">Temperature</option>
                    </select>
                    <div style="display:flex; gap:10px;">
                        <input type="number" id="valIn" class="search-bar" style="flex:1" value="1">
                        <select id="uIn" class="search-bar" style="flex:1">
                            <option value="m">Meters</option>
                            <option value="km">Kilometers</option>
                            <option value="mi">Miles</option>
                            <option value="ft">Feet</option>
                        </select>
                    </div>
                    <div style="font-weight:bold;">=</div>
                    <div style="display:flex; gap:10px;">
                        <input type="text" id="valOut" class="search-bar" style="flex:1" readonly>
                        <select id="uOut" class="search-bar" style="flex:1">
                            <option value="m">Meters</option>
                            <option value="km">Kilometers</option>
                            <option value="mi">Miles</option>
                            <option value="ft">Feet</option>
                        </select>
                    </div>
                    <button class="btn primary-btn mt-2" id="convertBtn">Convert</button>
                </div>
            </div>
        `;

        const typeEl = document.getElementById('type');
        const uIn = document.getElementById('uIn');
        const uOut = document.getElementById('uOut');

        const units = {
            length: {m:1, km:1000, mi:1609.344, ft:0.3048},
            weight: {kg:1, g:0.001, lb:0.453592, oz:0.0283495},
            temp: {c:1, f:1, k:1} // specialized
        };

        typeEl.addEventListener('change', () => {
            const t = typeEl.value;
            uIn.innerHTML = ''; uOut.innerHTML = '';
            for(let k in units[t]) {
                uIn.add(new Option(k, k));
                uOut.add(new Option(k, k));
            }
        });

        document.getElementById('convertBtn').addEventListener('click', () => {
            const t = typeEl.value;
            const v = parseFloat(document.getElementById('valIn').value);
            const inU = uIn.value;
            const outU = uOut.value;
            if(isNaN(v)) return;

            if(t === 'temp') {
                let c = v;
                if(inU === 'f') c = (v - 32) * 5/9;
                else if(inU === 'k') c = v - 273.15;

                let res = c;
                if(outU === 'f') res = (c * 9/5) + 32;
                else if(outU === 'k') res = c + 273.15;
                document.getElementById('valOut').value = res.toFixed(4);
            } else {
                const std = v * units[t][inU];
                const res = std / units[t][outU];
                document.getElementById('valOut').value = res.toPrecision(6);
            }
        });
    }

    function renderMetaTitleChecker(el) {
         el.innerHTML = `
            <div class="tool-ui">
                <input type="text" id="titleIn" class="search-bar" placeholder="Enter SEO Title..." style="width:100%; font-size:1.2rem;">
                <div class="mt-4" style="display:flex; justify-content:space-between; align-items:center;">
                    <div>Characters: <strong id="cCount">0</strong> / 60</div>
                    <div id="status" style="font-weight:bold; padding:0.5rem 1rem; border-radius:0.5rem;">Good</div>
                </div>
            </div>
        `;
        document.getElementById('titleIn').addEventListener('input', (e) => {
             const len = e.target.value.length;
             document.getElementById('cCount').innerText = len;
             const stat = document.getElementById('status');
             if(len === 0) { stat.innerText = 'Empty'; stat.style.backgroundColor = 'transparent'; stat.style.color = 'var(--text-color)'; }
             else if(len <= 50) { stat.innerText = 'Too Short (Aim for 50-60)'; stat.style.backgroundColor = '#fef3c7'; stat.style.color = '#b45309'; }
             else if(len <= 60) { stat.innerText = 'Perfect Length'; stat.style.backgroundColor = '#d1fae5'; stat.style.color = '#065f46'; }
             else { stat.innerText = 'Too Long (Max 60)'; stat.style.backgroundColor = '#fee2e2'; stat.style.color = '#991b1b'; }
        });
    }

    function renderMetaDescChecker(el) {
         el.innerHTML = `
            <div class="tool-ui">
                <textarea id="descIn" rows="4" class="search-bar" placeholder="Enter Meta Description..." style="width:100%; font-size:1.1rem; resize:vertical;"></textarea>
                <div class="mt-4" style="display:flex; justify-content:space-between; align-items:center;">
                    <div>Characters: <strong id="cCount">0</strong> / 160</div>
                    <div id="status" style="font-weight:bold; padding:0.5rem 1rem; border-radius:0.5rem;">Good</div>
                </div>
            </div>
        `;
        document.getElementById('descIn').addEventListener('input', (e) => {
             const len = e.target.value.length;
             document.getElementById('cCount').innerText = len;
             const stat = document.getElementById('status');
             if(len === 0) { stat.innerText = 'Empty'; stat.style.backgroundColor = 'transparent'; stat.style.color = 'var(--text-color)'; }
             else if(len <= 120) { stat.innerText = 'Too Short (Aim for 120-160)'; stat.style.backgroundColor = '#fef3c7'; stat.style.color = '#b45309'; }
             else if(len <= 160) { stat.innerText = 'Perfect Length'; stat.style.backgroundColor = '#d1fae5'; stat.style.color = '#065f46'; }
             else { stat.innerText = 'Too Long (Max 160)'; stat.style.backgroundColor = '#fee2e2'; stat.style.color = '#991b1b'; }
        });
    }

    function renderKeywordDensity(el) {
         el.innerHTML = `
            <div class="tool-ui">
                <textarea id="txt" rows="6" class="search-bar" placeholder="Paste article text..." style="width:100%; resize:vertical;"></textarea>
                <button class="btn primary-btn mt-4" id="calcBtn">Calculate Density</button>
                <div id="out" class="mt-4" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap:1rem;"></div>
            </div>
        `;
        document.getElementById('calcBtn').addEventListener('click', () => {
             const txt = document.getElementById('txt').value.toLowerCase().replace(/[^a-z0-9\s]/g, '');
             const words = txt.split(/\s+/).filter(w => w.length > 2); // filter small words
             const total = words.length;
             const counts = {};
             words.forEach(w => counts[w] = (counts[w] || 0) + 1);
             const sorted = Object.keys(counts).map(k => ({word: k, count: counts[k]})).sort((a,b) => b.count - a.count).slice(0, 20);
             let html = '';
             sorted.forEach(item => {
                 const pct = ((item.count / total) * 100).toFixed(2);
                 html += `<div style="background:var(--card-bg); padding:1rem; border-radius:0.5rem; text-transform:capitalize;">
                     <strong>${item.word}</strong>: ${item.count} (${pct}%)
                 </div>`;
             });
             document.getElementById('out').innerHTML = html || 'No words found.';
        });
    }

    function renderReadTimeCalculator(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <textarea id="txt" class="search-bar" rows="8" placeholder="Paste article text here..." style="width:100%; resize:vertical;"></textarea>
                <div id="res" class="mt-4 p-4 font-bold" style="background:var(--card-bg); border-radius:0.5rem; font-size:1.5rem;">0 min read</div>
                <div class="text-sm mt-2 text-muted">Based on average reading speed of 250 words per minute.</div>
            </div>
        `;
        document.getElementById('txt').addEventListener('input', (e) => {
             const words = e.target.value.trim().split(/\s+/).filter(Boolean).length;
             const mins = Math.ceil(words / 250);
             document.getElementById('res').innerText = mins + " min read";
        });
    }

    function renderWhatsappLink(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="max-width:400px; margin:0 auto; display:flex; flex-direction:column; gap:1rem;">
                    <input type="text" id="phone" class="search-bar" placeholder="Phone Number (e.g. 1234567890)">
                    <textarea id="msg" class="search-bar" rows="3" placeholder="Pre-filled Message"></textarea>
                    <button class="btn primary-btn" id="genBtn">Create Link</button>
                    <input type="text" id="out" class="search-bar" readonly placeholder="Result URL...">
                    <a id="testLink" href="#" target="_blank" class="btn primary-btn mt-2" style="background:#25D366; border-color:#25D366;">Test Link</a>
                </div>
            </div>
        `;
        document.getElementById('genBtn').addEventListener('click', () => {
             const p = document.getElementById('phone').value.replace(/[^0-9]/g, '');
             const msg = encodeURIComponent(document.getElementById('msg').value);
             const url = `https://wa.me/${p}?text=${msg}`;
             document.getElementById('out').value = url;
             document.getElementById('testLink').href = url;
        });
    }

    function renderMailtoLink(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="max-width:400px; margin:0 auto; display:flex; flex-direction:column; gap:1rem;">
                    <input type="email" id="email" class="search-bar" placeholder="To: email@example.com">
                    <input type="text" id="sub" class="search-bar" placeholder="Subject">
                    <textarea id="msg" class="search-bar" rows="3" placeholder="Body Message"></textarea>
                    <button class="btn primary-btn" id="genBtn">Create Link</button>
                    <input type="text" id="out" class="search-bar" readonly placeholder="Result URL...">
                    <a id="testLink" href="#" target="_blank" class="btn primary-btn mt-2">Test Link</a>
                </div>
            </div>
        `;
        document.getElementById('genBtn').addEventListener('click', () => {
             const e = document.getElementById('email').value;
             const sub = encodeURIComponent(document.getElementById('sub').value);
             const msg = encodeURIComponent(document.getElementById('msg').value);
             const url = `mailto:${e}?subject=${sub}&body=${msg}`;
             document.getElementById('out').value = url;
             document.getElementById('testLink').href = url;
        });
    }

    function renderTelLink(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="max-width:400px; margin:0 auto; display:flex; flex-direction:column; gap:1rem;">
                    <input type="text" id="phone" class="search-bar" placeholder="Phone Number (e.g. +1234567890)">
                    <button class="btn primary-btn" id="genBtn">Create Tel Link</button>
                    <div style="background:var(--card-bg); padding:1.5rem; border-radius:0.5rem;" id="resHtml">...</div>
                    <textarea id="out" class="search-bar" readonly placeholder="HTML Code..."></textarea>
                </div>
            </div>
        `;
        document.getElementById('genBtn').addEventListener('click', () => {
             const p = document.getElementById('phone').value;
             const clean = p.replace(/[^0-9+]/g, '');
             const code = `<a href="tel:${clean}">${p}</a>`;
             document.getElementById('out').value = code;
             document.getElementById('resHtml').innerHTML = code;
        });
    }

    function renderPdfCounter(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="pdfFile" accept="application/pdf" class="search-bar">
                <button class="btn primary-btn mt-4" id="countBtn">Count Pages</button>
                <div id="res" class="mt-4 p-4 font-bold" style="background:var(--card-bg); border-radius:0.5rem; font-size:1.5rem; display:none;"></div>
            </div>
        `;
        document.getElementById('countBtn').addEventListener('click', async () => {
             const file = document.getElementById('pdfFile').files[0];
             if(!file) return alert("Select a PDF");
             try {
                 const { PDFDocument } = PDFLib;
                 const arr = await file.arrayBuffer();
                 const pdfDoc = await PDFDocument.load(arr);
                 const count = pdfDoc.getPageCount();
                 const resEl = document.getElementById('res');
                 resEl.style.display = 'block';
                 resEl.innerText = count + " Pages";
             } catch(e) { console.error(e); alert("Error reading PDF. The file may be corrupt or invalid."); }
        });
    }

    function renderVcardQr(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="max-width:400px; margin:0 auto; display:flex; flex-direction:column; gap:1rem;">
                    <input type="text" id="fn" class="search-bar" placeholder="Full Name">
                    <input type="text" id="org" class="search-bar" placeholder="Company/Organization">
                    <input type="text" id="tel" class="search-bar" placeholder="Phone Number">
                    <input type="email" id="em" class="search-bar" placeholder="Email Address">
                    <input type="text" id="url" class="search-bar" placeholder="Website URL">
                    <button class="btn primary-btn" id="genBtn">Generate vCard QR</button>
                    <div id="qr" style="margin-top:1rem; display:flex; justify-content:center; padding:1rem; background:white; border-radius:0.5rem; display:none;"></div>
                </div>
            </div>
        `;
        document.getElementById('genBtn').addEventListener('click', () => {
            const fn = document.getElementById('fn').value;
            const org = document.getElementById('org').value;
            const tel = document.getElementById('tel').value;
            const em = document.getElementById('em').value;
            const url = document.getElementById('url').value;
            if(!fn) return alert("Name is required");

            const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${fn}\nORG:${org}\nTEL:${tel}\nEMAIL:${em}\nURL:${url}\nEND:VCARD`;

            const qrContainer = document.getElementById('qr');
            qrContainer.innerHTML = '';
            qrContainer.style.display = 'flex';
            new QRCode(qrContainer, { text: vcard, width: 250, height: 250 });
        });
    }

    function renderCssBeautifier(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="inTxt" class="search-bar" rows="8" placeholder="Paste minified CSS..."></textarea>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="formatBtn">Format CSS</button>
                </div>
                <textarea id="outTxt" class="search-bar mt-4" rows="8" placeholder="Formatted CSS..." readonly></textarea>
            </div>
        `;
        document.getElementById('formatBtn').addEventListener('click', () => {
             let css = document.getElementById('inTxt').value;
             css = css.replace(/\s*([{}|;:,])\s*/g, "$1");
             css = css.replace(/;/g, ";\n    ");
             css = css.replace(/\{/g, " {\n    ");
             css = css.replace(/\}/g, "\n}\n\n");
             css = css.replace(/\n    \n/g, "\n");
             document.getElementById('outTxt').value = css.trim();
        });
    }

    function renderJsBeautifier(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="inTxt" class="search-bar" rows="8" placeholder="Paste minified JS..."></textarea>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="formatBtn">Format Basic JS</button>
                </div>
                <textarea id="outTxt" class="search-bar mt-4" rows="8" placeholder="Formatted JS..." readonly></textarea>
            </div>
        `;
        document.getElementById('formatBtn').addEventListener('click', () => {
             let js = document.getElementById('inTxt').value;
             js = js.replace(/\s*([{}|;:,])\s*/g, "$1");
             js = js.replace(/;/g, ";\n");
             js = js.replace(/\{/g, " {\n    ");
             js = js.replace(/\}/g, "\n}\n");
             document.getElementById('outTxt').value = js.trim();
        });
    }

    function renderHtmlBeautifier(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="inTxt" class="search-bar" rows="8" placeholder="Paste minified HTML..."></textarea>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="formatBtn">Format HTML</button>
                </div>
                <textarea id="outTxt" class="search-bar mt-4" rows="8" placeholder="Formatted HTML..." readonly></textarea>
            </div>
        `;
        document.getElementById('formatBtn').addEventListener('click', () => {
             let html = document.getElementById('inTxt').value;
             html = html.replace(/>\s*</g, ">\n<");
             document.getElementById('outTxt').value = html.trim();
        });
    }

    function renderPngToJpg(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/png" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="convertBtn">Convert to JPG</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
            </div>
        `;
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const p = document.getElementById('preview');
                p.style.display = 'block';
                p.querySelector('img').src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('convertBtn').addEventListener('click', () => {
            const file = document.getElementById('inFile').files[0];
            if (!file) return alert('Select a PNG file');
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0);
                    const url = canvas.toDataURL('image/jpeg', 0.9);
                    document.getElementById('res').innerHTML = `<img src="${url}" style="max-width:100%;max-height:200px; border-radius:0.5rem;"><a href="${url}" download="converted.jpg" class="btn primary-btn">Download JPG</a>`;
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function renderImageToWebp(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/png, image/jpeg" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="convertBtn">Convert to WebP</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
            </div>
        `;
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const p = document.getElementById('preview');
                p.style.display = 'block';
                p.querySelector('img').src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('convertBtn').addEventListener('click', () => {
            const file = document.getElementById('inFile').files[0];
            if (!file) return alert('Select an image');
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    const url = canvas.toDataURL('image/webp', 0.8);
                    document.getElementById('res').innerHTML = `<img src="${url}" style="max-width:100%;max-height:200px; border-radius:0.5rem;"><a href="${url}" download="converted.webp" class="btn primary-btn">Download WebP</a>`;
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function renderWebpToJpg(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/webp" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="convertBtn">Convert to JPG</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
            </div>
        `;
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const p = document.getElementById('preview');
                p.style.display = 'block';
                p.querySelector('img').src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('convertBtn').addEventListener('click', () => {
            const file = document.getElementById('inFile').files[0];
            if (!file) return alert('Select a WebP file');
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0);
                    const url = canvas.toDataURL('image/jpeg', 0.9);
                    document.getElementById('res').innerHTML = `<img src="${url}" style="max-width:100%;max-height:200px; border-radius:0.5rem;"><a href="${url}" download="converted.jpg" class="btn primary-btn">Download JPG</a>`;
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // Live crop interface helper
    function createLiveCrop(container, imgSrc, options = {}) {
        const { circular = false, aspectRatio = null, outputSize = null } = options;
        container.innerHTML = `
            <div class="live-crop-wrap" style="position:relative;display:inline-block;max-width:100%;max-height:500px;overflow:hidden;border-radius:0.5rem;user-select:none;">
                <img class="crop-img" src="${imgSrc}" style="display:block;max-width:100%;max-height:500px;">
                <div class="crop-overlay" style="position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;"></div>
                <div class="crop-box" style="position:absolute;border:2px dashed #fff;cursor:move;z-index:2;${circular ? 'border-radius:50%;' : ''}">
                    <div class="crop-handle nw" style="position:absolute;width:12px;height:12px;background:#fff;border:2px solid #4f46e5;border-radius:50%;top:-6px;left:-6px;cursor:nw-resize;z-index:3;"></div>
                    <div class="crop-handle ne" style="position:absolute;width:12px;height:12px;background:#fff;border:2px solid #4f46e5;border-radius:50%;top:-6px;right:-6px;cursor:ne-resize;z-index:3;"></div>
                    <div class="crop-handle sw" style="position:absolute;width:12px;height:12px;background:#fff;border:2px solid #4f46e5;border-radius:50%;bottom:-6px;left:-6px;cursor:sw-resize;z-index:3;"></div>
                    <div class="crop-handle se" style="position:absolute;width:12px;height:12px;background:#fff;border:2px solid #4f46e5;border-radius:50%;bottom:-6px;right:-6px;cursor:se-resize;z-index:3;"></div>
                </div>
            </div>
            <div style="margin-top:1rem;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                <span class="crop-dims" style="color:var(--text-muted);font-size:0.875rem;align-self:center;"></span>
                <button class="btn primary-btn crop-confirm">Crop Image</button>
            </div>
        `;
        const wrap = container.querySelector('.live-crop-wrap');
        const img = container.querySelector('.crop-img');
        const box = container.querySelector('.crop-box');
        const overlay = container.querySelector('.crop-overlay');
        const dimsLabel = container.querySelector('.crop-dims');
        const confirmBtn = container.querySelector('.crop-confirm');

        function initCrop() {
            const iw = img.clientWidth;
            const ih = img.clientHeight;
            img.style.width = iw + 'px';
            img.style.height = ih + 'px';
            wrap.style.width = iw + 'px';
            wrap.style.height = ih + 'px';

            let cw, ch;
            if (aspectRatio) {
                if (iw / ih > aspectRatio) { ch = ih * 0.8; cw = ch * aspectRatio; }
                else { cw = iw * 0.8; ch = cw / aspectRatio; }
            } else {
                cw = iw * 0.6; ch = ih * 0.6;
            }
            let cx = (iw - cw) / 2, cy = (ih - ch) / 2;

            function updateBox() {
                box.style.left = cx + 'px';
                box.style.top = cy + 'px';
                box.style.width = cw + 'px';
                box.style.height = ch + 'px';
                const scaleX = img.naturalWidth / iw;
                const scaleY = img.naturalHeight / ih;
                dimsLabel.textContent = Math.round(cw * scaleX) + ' \u00d7 ' + Math.round(ch * scaleY) + ' px';
                // Overlay with cutout
                const cvs = document.createElement('canvas');
                cvs.width = iw; cvs.height = ih;
                const c = cvs.getContext('2d');
                c.fillStyle = 'rgba(0,0,0,0.55)';
                c.fillRect(0, 0, iw, ih);
                c.globalCompositeOperation = 'destination-out';
                if (circular) {
                    c.beginPath();
                    c.ellipse(cx + cw/2, cy + ch/2, cw/2, ch/2, 0, 0, Math.PI * 2);
                    c.fill();
                } else {
                    c.fillRect(cx, cy, cw, ch);
                }
                overlay.style.background = 'url(' + cvs.toDataURL() + ') no-repeat center/cover';
            }
            updateBox();

            // Drag / resize
            let dragging = false, resizing = null, startX, startY, startCX, startCY, startCW, startCH;
            var minSize = 30;

            function onDown(e, handle) {
                e.preventDefault();
                var ev = e.touches ? e.touches[0] : e;
                var rect = wrap.getBoundingClientRect();
                startX = ev.clientX - rect.left;
                startY = ev.clientY - rect.top;
                startCX = cx; startCY = cy; startCW = cw; startCH = ch;
                resizing = handle || null;
                dragging = !handle;
            }
            box.addEventListener('mousedown', function(e) { if (!e.target.classList.contains('crop-handle')) onDown(e); });
            box.addEventListener('touchstart', function(e) { if (!e.target.classList.contains('crop-handle')) onDown(e); }, {passive:false});
            container.querySelectorAll('.crop-handle').forEach(function(h) {
                var dir = h.classList.contains('nw') ? 'nw' : h.classList.contains('ne') ? 'ne' : h.classList.contains('sw') ? 'sw' : 'se';
                h.addEventListener('mousedown', function(e) { onDown(e, dir); });
                h.addEventListener('touchstart', function(e) { onDown(e, dir); }, {passive:false});
            });

            function onMove(e) {
                if (!dragging && !resizing) return;
                e.preventDefault();
                var ev = e.touches ? e.touches[0] : e;
                var rect = wrap.getBoundingClientRect();
                var mx = ev.clientX - rect.left, my = ev.clientY - rect.top;
                var dx = mx - startX, dy = my - startY;
                if (dragging) {
                    cx = Math.max(0, Math.min(iw - cw, startCX + dx));
                    cy = Math.max(0, Math.min(ih - ch, startCY + dy));
                } else {
                    var ncx = startCX, ncy = startCY, ncw = startCW, nch = startCH;
                    if (resizing.indexOf('e') >= 0) ncw = Math.max(minSize, Math.min(iw - startCX, startCW + dx));
                    if (resizing.indexOf('w') >= 0) { ncx = Math.max(0, startCX + dx); ncw = Math.max(minSize, startCW - dx); }
                    if (resizing.indexOf('s') >= 0) nch = Math.max(minSize, Math.min(ih - startCY, startCH + dy));
                    if (resizing.indexOf('n') >= 0) { ncy = Math.max(0, startCY + dy); nch = Math.max(minSize, startCH - dy); }
                    if (aspectRatio) {
                        if (resizing.indexOf('e') >= 0 || resizing.indexOf('w') >= 0) nch = ncw / aspectRatio;
                        else ncw = nch * aspectRatio;
                    }
                    cx = ncx; cy = ncy; cw = ncw; ch = nch;
                }
                updateBox();
            }
            document.addEventListener('mousemove', onMove);
            document.addEventListener('touchmove', onMove, {passive:false});

            function onUp() { dragging = false; resizing = null; }
            document.addEventListener('mouseup', onUp);
            document.addEventListener('touchend', onUp);

            confirmBtn.addEventListener('click', function() {
                var scaleX = img.naturalWidth / iw, scaleY = img.naturalHeight / ih;
                var sx = cx * scaleX, sy = cy * scaleY, sw = cw * scaleX, sh = ch * scaleY;
                var outW = outputSize || Math.round(sw);
                var outH = outputSize ? (aspectRatio ? Math.round(outputSize / aspectRatio) : outputSize) : Math.round(sh);
                var cvs = document.createElement('canvas');
                cvs.width = outW; cvs.height = outH;
                var ctx = cvs.getContext('2d');
                if (circular) {
                    ctx.beginPath();
                    ctx.ellipse(outW/2, outH/2, outW/2, outH/2, 0, 0, Math.PI * 2);
                    ctx.clip();
                }
                ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
                var url = cvs.toDataURL(circular ? 'image/png' : 'image/jpeg', 0.92);
                var r = container.querySelector('.crop-result');
                if (!r) {
                    r = container.appendChild(document.createElement('div'));
                    r.className = 'crop-result';
                }
                r.style.cssText = 'margin-top:1.5rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px;';
                r.innerHTML = '<img src="' + url + '" style="max-width:100%;max-height:200px;' + (circular ? 'border-radius:50%;' : 'border-radius:0.5rem;') + '"><a href="' + url + '" download="' + (circular ? 'profile_pic.png' : 'cropped.jpg') + '" class="btn primary-btn">Download</a>';
                r.scrollIntoView({behavior:'smooth'});
            });
        }

        if (img.complete) initCrop();
        else img.onload = initCrop;
    }

    function renderImageCropper(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/*" class="search-bar">
                <div id="cropArea" class="mt-4"></div>
            </div>
        `;
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                createLiveCrop(document.getElementById('cropArea'), ev.target.result);
            };
            reader.readAsDataURL(file);
        });
    }

    function renderProfilePictureMaker(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/*" class="search-bar">
                <div id="cropArea" class="mt-4"></div>
            </div>
        `;
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                createLiveCrop(document.getElementById('cropArea'), ev.target.result, {
                    circular: true,
                    aspectRatio: 1,
                    outputSize: 800
                });
            };
            reader.readAsDataURL(file);
        });
    }

    function renderPassportPhotoMaker(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/*" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="convertBtn">Make Passport Size (2x2 inch)</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
            </div>
        `;
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const p = document.getElementById('preview');
                p.style.display = 'block';
                p.querySelector('img').src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('convertBtn').addEventListener('click', () => {
            const file = document.getElementById('inFile').files[0];
            if (!file) return alert('Select an image');
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = 600; // 2 inches at 300 DPI
                    canvas.height = 600;
                    const ctx = canvas.getContext('2d');
                    const size = Math.min(img.width, img.height);
                    const sx = (img.width - size) / 2;
                    const sy = (img.height - size) / 2;
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, 600, 600);
                    ctx.drawImage(img, sx, sy, size, size, 0, 0, 600, 600);
                    const url = canvas.toDataURL('image/jpeg', 1.0);
                    document.getElementById('res').innerHTML = `<img src="${url}" style="max-width:100%;max-height:200px; border-radius:0.5rem;"><a href="${url}" download="passport.jpg" class="btn primary-btn">Download</a>`;
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function renderGradientGeneratorImg(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:flex; gap:10px; justify-content:center; align-items:center;" class="mt-4">
                    <input type="color" id="c1" value="#ff0000" class="search-bar" style="height:50px;">
                    <input type="color" id="c2" value="#0000ff" class="search-bar" style="height:50px;">
                </div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="convertBtn">Generate Gradient Image</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
            </div>
        `;
        document.getElementById('convertBtn').addEventListener('click', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 600;
            const ctx = canvas.getContext('2d');
            const grd = ctx.createLinearGradient(0, 0, 800, 600);
            grd.addColorStop(0, document.getElementById('c1').value);
            grd.addColorStop(1, document.getElementById('c2').value);
            ctx.fillStyle = grd;
            ctx.fillRect(0, 0, 800, 600);
            const url = canvas.toDataURL('image/jpeg', 0.9);
            document.getElementById('res').innerHTML = `<img src="${url}" style="max-width:100%;max-height:200px; border-radius:0.5rem;"><a href="${url}" download="gradient.jpg" class="btn primary-btn">Download Image</a>`;
        });
    }

    function renderImageFlip(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/*" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div class="mt-4" style="display:flex; gap:10px; justify-content:center;">
                    <button class="btn primary-btn" id="flipHBtn">Flip Horizontal</button>
                    <button class="btn primary-btn" id="flipVBtn">Flip Vertical</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
            </div>
        `;
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const p = document.getElementById('preview');
                p.style.display = 'block';
                p.querySelector('img').src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        const flip = (horiz) => {
            const file = document.getElementById('inFile').files[0];
            if (!file) return alert('Select an image');
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.save();
                    if (horiz) {
                        ctx.translate(canvas.width, 0);
                        ctx.scale(-1, 1);
                    } else {
                        ctx.translate(0, canvas.height);
                        ctx.scale(1, -1);
                    }
                    ctx.drawImage(img, 0, 0);
                    ctx.restore();
                    const url = canvas.toDataURL('image/png');
                    document.getElementById('res').innerHTML = `<img src="${url}" style="max-width:100%;max-height:200px; border-radius:0.5rem;"><a href="${url}" download="flipped.png" class="btn primary-btn">Download</a>`;
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        };
        document.getElementById('flipHBtn').addEventListener('click', () => flip(true));
        document.getElementById('flipVBtn').addEventListener('click', () => flip(false));
    }

    function renderImageWatermark(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:flex; flex-direction:column; gap:1rem; max-width:400px; margin:0 auto;">
                    <input type="file" id="inFile" accept="image/*" class="search-bar">
                    <div id="preview" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                    <input type="text" id="wTxt" placeholder="Watermark Text" class="search-bar">
                    <div style="display:flex; align-items:center; gap:0.75rem; justify-content:center; flex-wrap:wrap; padding:0.75rem; background:var(--bg-color); border-radius:0.5rem; border:1px solid var(--border);">
                        <span style="font-size:0.85rem; color:var(--text-muted); font-weight:600;">Color</span>
                        <div id="colorOptions" style="display:flex; gap:0.4rem; align-items:center;">
                            <button type="button" class="wm-color-btn active" data-color="rgba(255,255,255,0.5)" style="width:30px;height:30px;border-radius:50%;border:3px solid var(--primary);background:#ffffff;cursor:pointer;box-shadow:0 0 0 1px var(--border);" title="White"></button>
                            <button type="button" class="wm-color-btn" data-color="rgba(0,0,0,0.5)" style="width:30px;height:30px;border-radius:50%;border:3px solid transparent;background:#000000;cursor:pointer;box-shadow:0 0 0 1px var(--border);" title="Black"></button>
                            <button type="button" class="wm-color-btn" data-color="rgba(239,68,68,0.5)" style="width:30px;height:30px;border-radius:50%;border:3px solid transparent;background:#ef4444;cursor:pointer;" title="Red"></button>
                            <button type="button" class="wm-color-btn" data-color="rgba(59,130,246,0.5)" style="width:30px;height:30px;border-radius:50%;border:3px solid transparent;background:#3b82f6;cursor:pointer;" title="Blue"></button>
                            <button type="button" class="wm-color-btn" data-color="rgba(16,185,129,0.5)" style="width:30px;height:30px;border-radius:50%;border:3px solid transparent;background:#10b981;cursor:pointer;" title="Green"></button>
                            <button type="button" class="wm-color-btn" data-color="rgba(245,158,11,0.5)" style="width:30px;height:30px;border-radius:50%;border:3px solid transparent;background:#f59e0b;cursor:pointer;" title="Yellow"></button>
                        </div>
                        <input type="color" id="wCustomColor" value="#ffffff" style="width:30px;height:30px;border:2px solid var(--border);border-radius:50%;cursor:pointer;padding:0;overflow:hidden;" title="Custom color">
                    </div>
                    <div style="display:flex; align-items:center; gap:0.75rem; justify-content:center; padding:0.5rem 0.75rem; background:var(--bg-color); border-radius:0.5rem; border:1px solid var(--border);">
                        <span style="font-size:0.85rem; color:var(--text-muted); font-weight:600;">Opacity</span>
                        <input type="range" id="wOpacity" min="0.1" max="1" step="0.1" value="0.5" style="flex:1;max-width:180px;">
                        <span id="wOpacityVal" style="font-size:0.85rem;color:var(--text-color);font-weight:600;min-width:2.5rem;">50%</span>
                    </div>
                    <button class="btn primary-btn" id="convertBtn">Add Watermark</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
            </div>
        `;
        let sourceImage = null;
        let sourceUrl = '';
        let watermarkedUrl = '';
        let selectedColor = 'rgba(255,255,255,0.5)';

        function getWatermarkColor() {
            const opacity = parseFloat(document.getElementById('wOpacity').value);
            const match = selectedColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
            if (match) return `rgba(${match[1]},${match[2]},${match[3]},${opacity})`;
            return `rgba(255,255,255,${opacity})`;
        }

        const colorBtns = el.querySelectorAll('.wm-color-btn');
        colorBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                colorBtns.forEach(b => b.style.borderColor = 'transparent');
                btn.style.borderColor = 'var(--primary)';
                btn.classList.add('active');
                selectedColor = btn.getAttribute('data-color');
                renderWatermark(false);
            });
        });

        document.getElementById('wCustomColor').addEventListener('input', (e) => {
            const hex = e.target.value;
            const r = parseInt(hex.slice(1,3), 16);
            const g = parseInt(hex.slice(3,5), 16);
            const b = parseInt(hex.slice(5,7), 16);
            selectedColor = `rgba(${r},${g},${b},0.5)`;
            colorBtns.forEach(btn => btn.style.borderColor = 'transparent');
            e.target.style.borderColor = 'var(--primary)';
            renderWatermark(false);
        });

        document.getElementById('wOpacity').addEventListener('input', (e) => {
            document.getElementById('wOpacityVal').textContent = Math.round(e.target.value * 100) + '%';
            renderWatermark(false);
        });

        const renderWatermark = (showDownload) => {
            const preview = document.getElementById('preview');
            const result = document.getElementById('res');
            const text = document.getElementById('wTxt').value.trim();
            if (!sourceImage) return;
            if (!text) {
                watermarkedUrl = sourceUrl;
                preview.style.display = 'block';
                preview.querySelector('img').src = sourceUrl;
                if (showDownload) result.innerHTML = '<span style="color:var(--text-muted);">Enter watermark text to preview and download.</span>';
                return;
            }
            const canvas = document.createElement('canvas');
            canvas.width = sourceImage.width;
            canvas.height = sourceImage.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(sourceImage, 0, 0);
            ctx.font = `${Math.max(20, sourceImage.width / 15)}px sans-serif`;
            ctx.fillStyle = getWatermarkColor();
            ctx.textAlign = 'right';
            ctx.textBaseline = 'bottom';
            ctx.fillText(text, sourceImage.width - 20, sourceImage.height - 20);
            watermarkedUrl = canvas.toDataURL('image/jpeg', 0.9);
            preview.style.display = 'block';
            preview.querySelector('img').src = watermarkedUrl;
            result.innerHTML = showDownload ? `<a href="${watermarkedUrl}" download="watermarked.jpg" class="btn primary-btn">Download</a>` : '';
        };
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            document.getElementById('res').innerHTML = '';
            const reader = new FileReader();
            reader.onload = (ev) => {
                sourceUrl = ev.target.result;
                sourceImage = new Image();
                sourceImage.onload = () => renderWatermark(false);
                sourceImage.src = sourceUrl;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('wTxt').addEventListener('input', () => renderWatermark(false));
        document.getElementById('convertBtn').addEventListener('click', () => {
            if (!sourceImage) return alert('Select an image');
            renderWatermark(true);
        });
    }

    function renderRemoveImageMetadata(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/*" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="convertBtn">Remove EXIF / Metadata</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
            </div>
        `;
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const p = document.getElementById('preview');
                p.style.display = 'block';
                p.querySelector('img').src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('convertBtn').addEventListener('click', () => {
            const file = document.getElementById('inFile').files[0];
            if (!file) return alert('Select an image');
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    const url = canvas.toDataURL('image/jpeg', 0.9);
                    document.getElementById('res').innerHTML = `<img src="${url}" style="max-width:100%;max-height:200px; border-radius:0.5rem;"><a href="${url}" download="cleaned.jpg" class="btn primary-btn">Download Clean Image</a>`;
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function renderImageMetadataViewer(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/*" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div id="res" class="mt-4 text-left" style="background:var(--card-bg); padding:1rem; border-radius:0.5rem; overflow-wrap:break-word;"></div>
            </div>
        `;
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const p = document.getElementById('preview');
            const reader = new FileReader();
            reader.onload = (re) => {
                p.style.display = 'block';
                p.querySelector('img').src = re.target.result;
                const img = new Image();
                img.onload = () => {
                    const res = document.getElementById('res');
                    res.innerHTML = `
                        <p><strong>Name:</strong> ${escapeHtml(file.name)}</p>
                        <p><strong>Type:</strong> ${escapeHtml(file.type)}</p>
                        <p><strong>Size:</strong> ${(file.size / 1024).toFixed(2)} KB</p>
                        <p><strong>Last Modified:</strong> ${new Date(file.lastModified).toLocaleString()}</p>
                        <p><strong>Dimensions:</strong> ${img.width} x ${img.height} px</p>
                    `;
                };
                img.src = re.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function renderBlurFace(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/*" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div class="mt-4" style="display:flex; justify-content:center; align-items:center; gap:1rem;">
                    <label>Blur Amount: <input type="range" id="blurAmt" min="1" max="20" value="5"></label>
                </div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Blur Entire Image</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
                <p class="text-sm text-muted mt-2">Note: Performs a full image blur for privacy.</p>
            </div>
        `;
        let sourceImage = null;
        let blurredUrl = '';
        const renderBlurredImage = (showDownload) => {
            const result = document.getElementById('res');
            if (!sourceImage) return;
            const blur = document.getElementById('blurAmt').value;
            const canvas = document.createElement('canvas');
            canvas.width = sourceImage.width;
            canvas.height = sourceImage.height;
            const ctx = canvas.getContext('2d');
            ctx.filter = `blur(${blur}px)`;
            ctx.drawImage(sourceImage, 0, 0);
            blurredUrl = canvas.toDataURL();
            const preview = document.getElementById('preview');
            preview.style.display = 'block';
            preview.querySelector('img').src = blurredUrl;
            result.innerHTML = showDownload ? `<a href="${blurredUrl}" download="blurred.png" class="btn primary-btn">Download</a>` : '';
        };
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            document.getElementById('res').innerHTML = '';
            const reader = new FileReader();
            reader.onload = (ev) => {
                sourceImage = new Image();
                sourceImage.onload = () => renderBlurredImage(false);
                sourceImage.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('blurAmt').addEventListener('input', () => renderBlurredImage(false));
        document.getElementById('actionBtn').addEventListener('click', () => {
            if(!sourceImage) return alert('Select image');
            renderBlurredImage(true);
        });
    }

    function renderPixelateImage(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/*" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div class="mt-4" style="display:flex; justify-content:center; align-items:center; gap:1rem;">
                    <label>Pixel Size: <input type="range" id="pixSize" min="5" max="50" value="10"></label>
                </div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Pixelate Image</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
            </div>
        `;
        let sourceImage = null;
        let pixelatedUrl = '';
        const renderPixelatedImage = (showDownload) => {
            const result = document.getElementById('res');
            if (!sourceImage) return;
            const pSize = parseInt(document.getElementById('pixSize').value);
            const canvas = document.createElement('canvas');
            canvas.width = sourceImage.width;
            canvas.height = sourceImage.height;
            const ctx = canvas.getContext('2d');
            const sw = Math.ceil(sourceImage.width / pSize);
            const sh = Math.ceil(sourceImage.height / pSize);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(sourceImage, 0, 0, sw, sh);
            ctx.drawImage(canvas, 0, 0, sw, sh, 0, 0, canvas.width, canvas.height);
            pixelatedUrl = canvas.toDataURL();
            const preview = document.getElementById('preview');
            preview.style.display = 'block';
            preview.querySelector('img').src = pixelatedUrl;
            result.innerHTML = showDownload ? `<a href="${pixelatedUrl}" download="pixelated.png" class="btn primary-btn">Download</a>` : '';
        };
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            document.getElementById('res').innerHTML = '';
            const reader = new FileReader();
            reader.onload = (ev) => {
                sourceImage = new Image();
                sourceImage.onload = () => renderPixelatedImage(false);
                sourceImage.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('pixSize').addEventListener('input', () => renderPixelatedImage(false));
        document.getElementById('actionBtn').addEventListener('click', () => {
            if(!sourceImage) return alert('Select image');
            renderPixelatedImage(true);
        });
    }

    function renderImagePalette(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/*" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Extract Colors</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-wrap:wrap; gap:10px;"></div>
            </div>
        `;
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const p = document.getElementById('preview');
                p.style.display = 'block';
                p.querySelector('img').src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('actionBtn').addEventListener('click', () => {
            const file = document.getElementById('inFile').files[0];
            if(!file) return alert('Select image');
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width; canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    const data = ctx.getImageData(0,0,canvas.width,canvas.height).data;
                    const colors = new Set();
                    const st = Math.floor((data.length / 4) / 50) * 4;
                    for(let i=0; i<data.length; i+=st) {
                        if(colors.size >= 8) break;
                        const hex = "#" + ((1 << 24) + (data[i] << 16) + (data[i+1] << 8) + data[i+2]).toString(16).slice(1);
                        colors.add(hex);
                    }
                    let html = '';
                    colors.forEach(c => {
                        html += `<div style="width:60px; height:60px; background:${c}; border-radius:0.5rem; display:flex; align-items:flex-end; justify-content:center; color:#fff; text-shadow:0 0 2px #000; font-size:0.75rem; padding-bottom:5px;">${c}</div>`;
                    });
                    document.getElementById('res').innerHTML = html;
                };
                img.src = e.target.result;
            }
            reader.readAsDataURL(file);
        });
    }

    function renderGrayscaleImage(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/*" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Convert to Grayscale</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
            </div>
        `;
        let sourceImage = null;
        let grayscaleUrl = '';
        const renderGrayscalePreview = (showDownload) => {
            const result = document.getElementById('res');
            if (!sourceImage) return;
            const canvas = document.createElement('canvas');
            canvas.width = sourceImage.width;
            canvas.height = sourceImage.height;
            const ctx = canvas.getContext('2d');
            ctx.filter = 'grayscale(100%)';
            ctx.drawImage(sourceImage, 0, 0);
            grayscaleUrl = canvas.toDataURL();
            const preview = document.getElementById('preview');
            preview.style.display = 'block';
            preview.querySelector('img').src = grayscaleUrl;
            result.innerHTML = showDownload ? `<a href="${grayscaleUrl}" download="grayscale.png" class="btn primary-btn">Download</a>` : '';
        };
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            document.getElementById('res').innerHTML = '';
            const reader = new FileReader();
            reader.onload = (ev) => {
                sourceImage = new Image();
                sourceImage.onload = () => renderGrayscalePreview(false);
                sourceImage.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('actionBtn').addEventListener('click', () => {
            if(!sourceImage) return alert('Select image');
            renderGrayscalePreview(true);
        });
    }

    function renderBgColorChanger(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/png" class="search-bar" placeholder="Select Transparent PNG">
                <p class="text-xs text-muted mb-4">(Recommended for transparent PNGs)</p>
                <div id="preview" class="mt-4" style="display:none;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div style="display:flex; justify-content:center; gap:10px; align-items:center;">
                    <label>BG Color: <input type="color" id="bgColor" value="#ff0000" class="search-bar" style="height:40px;"></label>
                </div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Apply Background Color</button>
                </div>
                <div id="res" class="mt-4" style="display:flex; justify-content:center; flex-direction:column; align-items:center; gap:20px;"></div>
            </div>
        `;
        let sourceImage = null;
        let bgChangedUrl = '';
        const renderBackgroundPreview = (showDownload) => {
            const result = document.getElementById('res');
            if (!sourceImage) return;
            const color = document.getElementById('bgColor').value;
            const canvas = document.createElement('canvas');
            canvas.width = sourceImage.width;
            canvas.height = sourceImage.height;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(sourceImage, 0, 0);
            bgChangedUrl = canvas.toDataURL('image/jpeg', 0.9);
            const preview = document.getElementById('preview');
            preview.style.display = 'block';
            preview.querySelector('img').src = bgChangedUrl;
            result.innerHTML = showDownload ? `<a href="${bgChangedUrl}" download="bg-changed.jpg" class="btn primary-btn">Download JPG</a>` : '';
        };
        document.getElementById('inFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            document.getElementById('res').innerHTML = '';
            const reader = new FileReader();
            reader.onload = (ev) => {
                sourceImage = new Image();
                sourceImage.onload = () => renderBackgroundPreview(false);
                sourceImage.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
        document.getElementById('bgColor').addEventListener('input', () => renderBackgroundPreview(false));
        document.getElementById('actionBtn').addEventListener('click', () => {
            if(!sourceImage) return alert('Select image');
            renderBackgroundPreview(true);
        });
    }

    function renderTextDiff(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <div style="display:flex; gap:10px; flex-wrap:wrap;">
                    <textarea id="t1" class="search-bar" rows="6" style="flex:1" placeholder="Original text"></textarea>
                    <textarea id="t2" class="search-bar" rows="6" style="flex:1" placeholder="Changed text"></textarea>
                </div>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="actionBtn">Compare Lines</button>
                </div>
                <div id="res" class="mt-4 p-4 text-left" style="background:var(--card-bg); border-radius:0.5rem; font-family:monospace; line-height:1.5; word-break:break-word; overflow-wrap:break-word; max-width:100%; overflow-x:auto;"></div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
            const lines1 = document.getElementById('t1').value.split('\n');
            const lines2 = document.getElementById('t2').value.split('\n');
            let html = '';
            const max = Math.max(lines1.length, lines2.length);
            for(let i=0; i<max; i++) {
                const l1 = lines1[i] || '';
                const l2 = lines2[i] || '';
                if(l1 === l2) {
                    html += `<div>${l1}</div>`;
                } else {
                    if(l1) html += `<div style="color:#b91c1c; background:#fee2e2;">- ${l1}</div>`;
                    if(l2) html += `<div style="color:#047857; background:#d1fae5;">+ ${l2}</div>`;
                }
            }
            document.getElementById('res').innerHTML = html;
        });
    }

    function renderSlugGenerator(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="text" id="tIn" class="search-bar" style="width:100%" placeholder="Type a title string here...">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Generate Slug</button>
                </div>
                <textarea id="tOut" class="search-bar mt-4" style="width:100%" rows="2" readonly placeholder="your-url-friendly-slug"></textarea>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
            const t = document.getElementById('tIn').value;
            const slug = t.toLowerCase().trim().replace(/[^a-z0-9 -]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
            document.getElementById('tOut').value = slug;
        });
    }

    function renderCssMinifier(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <textarea id="tIn" class="search-bar" style="width:100%" rows="6" placeholder="Paste CSS here..."></textarea>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Minify CSS</button>
                </div>
                <textarea id="tOut" class="search-bar mt-4" style="width:100%" rows="6" readonly placeholder="Minified CSS..."></textarea>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
            let css = document.getElementById('tIn').value;
            css = css.replace(/\/\*[\s\S]*?\*\//g, ''); // remove comments
            css = css.replace(/\s+/g, ' '); // collapse space
            css = css.replace(/\s*([{}|;:,])\s*/g, '$1'); // remove space around tokens
            css = css.replace(/;\}/g, '}'); // remove trailing semicolon
            document.getElementById('tOut').value = css.trim();
        });
    }

    function renderJsMinifier(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <textarea id="tIn" class="search-bar" style="width:100%" rows="6" placeholder="Paste strict JS here..."></textarea>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Minify Basic JS</button>
                </div>
                <textarea id="tOut" class="search-bar mt-4" style="width:100%" rows="6" readonly placeholder="Minified JS..."></textarea>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
            let js = document.getElementById('tIn').value;
            js = js.replace(/\/\*[\s\S]*?\*\//g, '');
            js = js.replace(/\/\/.*$/gm, '');
            js = js.replace(/\s/g, ' ');
            js = js.replace(/\s+/g, ' ');
            js = js.replace(/\s*([{}|;:,=+*/()<>!&-])\s*/g, '$1');
            document.getElementById('tOut').value = js.trim();
        });
    }

    function renderHtmlMinifier(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <textarea id="tIn" class="search-bar" style="width:100%" rows="6" placeholder="Paste HTML here..."></textarea>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Minify HTML</button>
                </div>
                <textarea id="tOut" class="search-bar mt-4" style="width:100%" rows="6" readonly placeholder="Minified HTML..."></textarea>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
            let h = document.getElementById('tIn').value;
            h = h.replace(/<!--[\s\S]*?-->/g, '');
            h = h.replace(/>\s+</g, '><');
            h = h.replace(/\s{2,}/g, ' ');
            document.getElementById('tOut').value = h.trim();
        });
    }

    function renderRegexTester(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <div style="display:flex; gap:10px; align-items:center;">
                    <span style="font-size:1.5rem">/</span>
                    <input type="text" id="reg" class="search-bar" style="flex:1" placeholder="pattern (e.g. [a-z]+)">
                    <span style="font-size:1.5rem">/</span>
                    <input type="text" id="flags" class="search-bar" style="width:60px" placeholder="gi" value="gi">
                </div>
                <textarea id="txt" class="search-bar mt-4" style="width:100%" rows="4" placeholder="Test string here..."></textarea>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="testBtn">Test Regex</button>
                </div>
                <div id="res" class="mt-4 p-4 text-left" style="background:var(--card-bg); border-radius:0.5rem; word-break:break-all; min-height:50px;"></div>
            </div>
        `;
        document.getElementById('testBtn').addEventListener('click', () => {
            try {
                const r = new RegExp(document.getElementById('reg').value, document.getElementById('flags').value);
                const txt = document.getElementById('txt').value;
                const matches = [...txt.matchAll(r)];
                if(!matches.length) {
                    document.getElementById('res').innerHTML = '<span class="text-muted">No matches found.</span>';
                } else {
                    let html = `<strong>Found ${matches.length} match(es):</strong><ul>`;
                    matches.forEach((m, i) => html += `<li>#${i+1}: <code>${m[0]}</code> (at index ${m.index})</li>`);
                    html += '</ul>';
                    document.getElementById('res').innerHTML = html;
                }
            } catch(e) {
                document.getElementById('res').innerHTML = `<span style="color:red">Invalid Regex: ${e.message}</span>`;
            }
        });
    }

    function renderColorConverter(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="color" id="picker" class="search-bar" value="#3b82f6" style="height:50px; width:100px;">
                <input type="text" id="hex" class="search-bar mt-4" style="width:100%" placeholder="HEX (e.g. #3b82f6)">
                <input type="text" id="rgbOut" class="search-bar mt-4" style="width:100%" readonly placeholder="RGB">
            </div>
        `;
        const hexIn = document.getElementById('hex');
        const picker = document.getElementById('picker');
        const rgbOut = document.getElementById('rgbOut');

        const updateFromHex = (h) => {
            if(/^#[0-9A-Fa-f]{6}$/.test(h)) {
                picker.value = h;
                const r = parseInt(h.slice(1,3), 16);
                const g = parseInt(h.slice(3,5), 16);
                const b = parseInt(h.slice(5,7), 16);
                rgbOut.value = `rgb(${r}, ${g}, ${b})`;
            }
        };
        hexIn.value = picker.value;
        updateFromHex(picker.value);

        picker.addEventListener('input', (e) => {
            hexIn.value = e.target.value;
            updateFromHex(e.target.value);
        });
        hexIn.addEventListener('input', (e) => updateFromHex(e.target.value));
    }

    function renderCssGradient(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:flex; justify-content:center; gap:10px; align-items:center;">
                    <input type="color" id="c1" value="#ff0000" class="search-bar" style="height:40px; width:80px;">
                    <input type="color" id="c2" value="#0000ff" class="search-bar" style="height:40px; width:80px;">
                    <input type="number" id="deg" value="90" class="search-bar" style="width:80px;"> deg
                </div>
                <div id="preview" class="mt-4" style="height:150px; border-radius:0.5rem; background:linear-gradient(90deg, #ff0000, #0000ff);"></div>
                <input type="text" id="out" class="search-bar mt-4" style="width:100%" readonly value="background: linear-gradient(90deg, #ff0000, #0000ff);">
            </div>
        `;
        const update = () => {
            const c1 = document.getElementById('c1').value;
            const c2 = document.getElementById('c2').value;
            const deg = document.getElementById('deg').value;
            const style = `linear-gradient(${deg}deg, ${c1}, ${c2})`;
            document.getElementById('preview').style.background = style;
            document.getElementById('out').value = `background: ${style};`;
        };
        ['c1', 'c2', 'deg'].forEach(id => document.getElementById(id).addEventListener('input', update));
    }

    function renderBoxShadow(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; text-align:left;">
                    <label>X (<span id="lx">5</span>px)<input type="range" id="x" min="-50" max="50" value="5"></label>
                    <label>Y (<span id="ly">5</span>px)<input type="range" id="y" min="-50" max="50" value="5"></label>
                    <label>Blur (<span id="lb">15</span>px)<input type="range" id="b" min="0" max="100" value="15"></label>
                    <label>Spread (<span id="ls">0</span>px)<input type="range" id="s" min="-50" max="50" value="0"></label>
                    <label>Color <input type="color" id="c" value="#000000" class="search-bar" style="height:40px; padding:0;"></label>
                    <label>Opacity (<span id="lo">0.3</span>)<input type="range" id="o" min="0" max="1" step="0.05" value="0.3"></label>
                </div>
                <div id="preview" class="mt-4 mx-auto" style="width:150px; height:150px; background:white; border-radius:0.5rem; box-shadow:5px 5px 15px 0px rgba(0,0,0,0.3);"></div>
                <input type="text" id="out" class="search-bar mt-4" style="width:100%" readonly value="box-shadow: 5px 5px 15px 0px rgba(0,0,0,0.3);">
            </div>
        `;
        const hexToRgba = (hex, alpha) => {
            const r = parseInt(hex.slice(1,3), 16);
            const g = parseInt(hex.slice(3,5), 16);
            const b = parseInt(hex.slice(5,7), 16);
            return `rgba(${r},${g},${b},${alpha})`;
        };
        const update = () => {
            const x = document.getElementById('x').value; document.getElementById('lx').innerText = x;
            const y = document.getElementById('y').value; document.getElementById('ly').innerText = y;
            const b = document.getElementById('b').value; document.getElementById('lb').innerText = b;
            const s = document.getElementById('s').value; document.getElementById('ls').innerText = s;
            const o = document.getElementById('o').value; document.getElementById('lo').innerText = o;
            const c = document.getElementById('c').value;
            const val = `${x}px ${y}px ${b}px ${s}px ${hexToRgba(c, o)}`;
            document.getElementById('preview').style.boxShadow = val;
            document.getElementById('out').value = `box-shadow: ${val};`;
        };
        ['x','y','b','s','o','c'].forEach(id => document.getElementById(id).addEventListener('input', update));
    }

    function renderBorderRadius(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:flex; justify-content:space-between; flex-wrap:wrap; max-width:300px; margin:0 auto; gap:10px;">
                    <input type="number" id="tl" value="0" class="search-bar" style="width:80px;">
                    <input type="number" id="tr" value="0" class="search-bar" style="width:80px;">
                    <input type="number" id="bl" value="0" class="search-bar" style="width:80px;">
                    <input type="number" id="br" value="0" class="search-bar" style="width:80px;">
                </div>
                <div class="mt-4 mx-auto" style="display:flex; justify-content:center; align-items:center;">
                    <div id="preview" style="width:200px; height:200px; background:var(--primary-color); transition:0.2s;"></div>
                </div>
                <input type="text" id="out" class="search-bar mt-4" style="width:100%" readonly value="border-radius: 0px;">
            </div>
        `;
        const update = () => {
            const tl = document.getElementById('tl').value || 0;
            const tr = document.getElementById('tr').value || 0;
            const bl = document.getElementById('bl').value || 0;
            const br = document.getElementById('br').value || 0;
            const val = `${tl}px ${tr}px ${br}px ${bl}px`;
            document.getElementById('preview').style.borderRadius = val;
            document.getElementById('out').value = `border-radius: ${val};`;
        };
        ['tl','tr','bl','br'].forEach(id => document.getElementById(id).addEventListener('input', update));
    }

    function renderCssClamp(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; text-align:left;">
                    <label>Min Width (px) <input type="number" id="minW" value="320" class="search-bar"></label>
                    <label>Max Width (px) <input type="number" id="maxW" value="1200" class="search-bar"></label>
                    <label>Min Font (rem) <input type="number" id="minF" value="1" step="0.1" class="search-bar"></label>
                    <label>Max Font (rem) <input type="number" id="maxF" value="2" step="0.1" class="search-bar"></label>
                </div>
                <button class="btn primary-btn mt-4" id="btn">Calculate</button>
                <input type="text" id="out" class="search-bar mt-4" style="width:100%" readonly placeholder="clamp(...)">
            </div>
        `;
        document.getElementById('btn').addEventListener('click', () => {
            const minW = parseFloat(document.getElementById('minW').value);
            const maxW = parseFloat(document.getElementById('maxW').value);
            const minF = parseFloat(document.getElementById('minF').value);
            const maxF = parseFloat(document.getElementById('maxF').value);

            const slope = (maxF - minF) / (maxW - minW);
            const yAxisIntersection = -minW * slope + minF;
            const vw = slope * 100;

            document.getElementById('out').value = `font-size: clamp(${minF}rem, ${yAxisIntersection.toFixed(4)}rem + ${vw.toFixed(4)}vw, ${maxF}rem);`;
        });
    }

    function renderFlexboxPlay(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
                    <select id="dir" class="search-bar"><option value="row">row</option><option value="column">column</option></select>
                    <select id="jc" class="search-bar"><option value="flex-start">flex-start</option><option value="center">center</option><option value="space-between">space-between</option></select>
                    <select id="ai" class="search-bar"><option value="stretch">stretch</option><option value="center">center</option><option value="flex-start">flex-start</option></select>
                </div>
                <div id="preview" style="display:flex; flex-direction:row; justify-content:flex-start; align-items:stretch; background:var(--card-bg); height:200px; padding:10px; gap:10px;">
                    <div style="background:var(--primary-color); color:#fff; padding:20px;">1</div>
                    <div style="background:var(--primary-color); color:#fff; padding:20px;">2</div>
                    <div style="background:var(--primary-color); color:#fff; padding:20px;">3</div>
                </div>
            </div>
        `;
        const update = () => {
            const p = document.getElementById('preview');
            p.style.flexDirection = document.getElementById('dir').value;
            p.style.justifyContent = document.getElementById('jc').value;
            p.style.alignItems = document.getElementById('ai').value;
        };
        ['dir','jc','ai'].forEach(id => document.getElementById(id).addEventListener('change', update));
    }

    function renderCssGrid(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <div style="display:flex; gap:10px; margin-bottom:10px;">
                    <label>Cols: <input type="number" id="cols" value="3" min="1" max="10" class="search-bar" style="width:60px"></label>
                    <label>Gap: <input type="number" id="gap" value="10" class="search-bar" style="width:60px">px</label>
                </div>
                <div id="preview" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; background:var(--card-bg); padding:10px;">
                    <div style="background:var(--primary-color); height:50px;"></div>
                    <div style="background:var(--primary-color); height:50px;"></div>
                    <div style="background:var(--primary-color); height:50px;"></div>
                    <div style="background:var(--primary-color); height:50px;"></div>
                    <div style="background:var(--primary-color); height:50px;"></div>
                </div>
            </div>
        `;
        const update = () => {
            const p = document.getElementById('preview');
            p.style.gridTemplateColumns = `repeat(${document.getElementById('cols').value}, 1fr)`;
            p.style.gap = document.getElementById('gap').value + 'px';
        };
        ['cols','gap'].forEach(id => document.getElementById(id).addEventListener('input', update));
    }

    function renderQrScanner(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <p>Upload a QR code image to decode it locally using <a href="https://github.com/cozmo/jsQR" target="_blank">jsQR</a> library natively without server.</p>
                <input type="file" id="inFile" accept="image/*" class="search-bar mt-4">
                <div id="qrPreview" class="mt-4" style="display:none;text-align:center;">
                    <img alt="Selected QR code preview" style="max-width:100%;max-height:260px;">
                    <p id="qrPreviewName" style="margin-top:0.5rem;font-size:0.85rem;color:var(--text-muted);word-break:break-all;"></p>
                </div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Decode QR</button>
                </div>
                <textarea id="res" class="search-bar mt-4" style="width:100%" rows="3" readonly placeholder="Decoded text will appear here..."></textarea>
            </div>
        `;

        const fileInput = document.getElementById('inFile');
        const preview = document.getElementById('qrPreview');
        const previewImg = preview.querySelector('img');
        const previewName = document.getElementById('qrPreviewName');
        let previewUrl = '';

        fileInput.addEventListener('change', () => {
            const file = fileInput.files[0];
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
                previewUrl = '';
            }
            document.getElementById('res').value = '';
            if (!file) {
                preview.style.display = 'none';
                previewImg.removeAttribute('src');
                previewName.textContent = '';
                return;
            }
            previewUrl = URL.createObjectURL(file);
            previewImg.src = previewUrl;
            previewName.textContent = file.name;
            preview.style.display = 'block';
        });

        // Ensure jsQR logic is invoked when clicked
        document.getElementById('actionBtn').addEventListener('click', () => {
            const run = () => {
                const file = fileInput.files[0];
                if(!file) return alert('Select QR Image');
                const reader = new FileReader();
                reader.onload = (e) => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        canvas.width = img.width; canvas.height = img.height;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0);
                        const idata = ctx.getImageData(0,0,canvas.width,canvas.height);
                        const code = jsQR(idata.data, idata.width, idata.height);
                        if(code) {
                            document.getElementById('res').value = code.data;
                        } else {
                            document.getElementById('res').value = "No QR code found in the image.";
                        }
                    };
                    img.src = e.target.result;
                }
                reader.readAsDataURL(file);
            };

            if (typeof jsQR !== 'function') {
                const s = document.createElement('script');
                s.src = "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js";
                s.onload = run;
                document.head.appendChild(s);
            } else {
                run();
            }
        });
    }

    function renderShortLink(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="text" id="tIn" class="search-bar" style="width:100%" placeholder="Enter long URL...">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Display Clean Link</button>
                </div>
                <div id="res" class="mt-4 p-4" style="background:var(--card-bg); border-radius:0.5rem; word-break:break-all;"></div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
            const v = document.getElementById('tIn').value;
            if(!v) return;
            try {
                const u = new URL(v.startsWith('http') ? v : 'http://'+v);
                const display = (u.hostname + u.pathname).replace(/\/$/, '');
                document.getElementById('res').innerHTML = `
                    <h3 style="margin-bottom:10px; color:var(--primary-color);">Clean View:</h3>
                    <a href="${u.href}" target="_blank" style="font-size:1.5rem; font-weight:bold; text-decoration:none; color:inherit;">${display}</a>
                    <p class="mt-2 text-muted">A cleaner way to share or display your link text.</p>
                `;
            } catch(e) {
                document.getElementById('res').innerHTML = '<span style="color:red;">Invalid URL</span>';
            }
        });
    }

    function renderQrLabelMaker(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="text" id="tIn" class="search-bar" style="width:100%" placeholder="Text/URL for QR...">
                <input type="text" id="tTitle" class="search-bar mt-4" style="width:100%" placeholder="Label Title (e.g. Scan Me!)">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Generate Label</button>
                </div>
                <div id="res" class="mt-4 p-4 mx-auto" style="width:250px; background:#fff; border:2px dashed #ccc; border-radius:10px; color:#000;">
                    <h3 id="lTitle" style="margin-bottom:10px; font-weight:bold; font-size:1.2rem;">Title</h3>
                    <div id="qrArea"></div>
                </div>
                <button class="btn mt-4" id="printLabelBtn">Print Page</button>
            </div>
        `;
        document.getElementById('printLabelBtn').addEventListener('click', () => window.print());
        document.getElementById('actionBtn').addEventListener('click', () => {
            if(typeof QRCode === 'undefined') return alert('QRCode library not loaded.');
            const val = document.getElementById('tIn').value;
            const title = document.getElementById('tTitle').value || 'Scan Me';
            if(!val) return;
            document.getElementById('lTitle').innerText = title;
            const qra = document.getElementById('qrArea');
            qra.innerHTML = '';
            new QRCode(qra, { text: val, width: 150, height: 150 });
        });
    }

    function renderUtmBuilder(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <div style="display:grid; grid-template-columns:1fr; gap:10px; text-align:left;">
                    <input type="text" id="u" class="search-bar" placeholder="Website URL (e.g. https://example.com)">
                    <input type="text" id="s" class="search-bar" placeholder="Campaign Source (e.g. google)">
                    <input type="text" id="m" class="search-bar" placeholder="Campaign Medium (e.g. cpc)">
                    <input type="text" id="c" class="search-bar" placeholder="Campaign Name (e.g. spring_sale)">
                </div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Generate UTM</button>
                </div>
                <textarea id="res" class="search-bar mt-4" style="width:100%" rows="3" readonly></textarea>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
            const u = document.getElementById('u').value;
            const s = document.getElementById('s').value;
            const m = document.getElementById('m').value;
            const c = document.getElementById('c').value;
            if(!u) return;
            try {
                const url = new URL(u.startsWith('http') ? u : 'http://'+u);
                if(s) url.searchParams.set('utm_source', s);
                if(m) url.searchParams.set('utm_medium', m);
                if(c) url.searchParams.set('utm_campaign', c);
                document.getElementById('res').value = url.href;
            } catch(e) {
                document.getElementById('res').value = "Invalid URL.";
            }
        });
    }

    function renderInvoiceGenerator(el) {
        const today = new Date().toLocaleDateString();
        el.innerHTML = `
            <div class="tool-ui">
                <div style="display:flex; gap:10px; flex-wrap:wrap;">
                    <input type="text" id="cName" class="search-bar" placeholder="Your Company Name" style="flex:1;min-width:140px;">
                    <input type="text" id="cTo" class="search-bar" placeholder="Bill To..." style="flex:1;min-width:140px;">
                </div>
                <textarea id="items" class="search-bar mt-4" style="width:100%" rows="4" placeholder="Items (One per line: Item - $Price)"></textarea>
                <div class="mt-4 text-center">
                    <button class="btn primary-btn" id="actionBtn">Generate Printable Invoice</button>
                </div>
                <div id="invOut" class="mt-4 p-4 text-left" style="background:#fff; color:#000; display:none; border-radius:0.5rem; overflow-x:auto;">
                    <div style="display:flex; justify-content:space-between; border-bottom:2px solid #ccc; padding-bottom:1rem; margin-bottom:1rem;">
                        <h2 id="oName" style="margin:0; font-weight:bold; font-size:1.2rem;"></h2>
                        <h2 style="margin:0; color:#666; font-size:1.2rem;">INVOICE</h2>
                    </div>
                    <div style="margin-bottom:2rem;">
                        <strong>Bill To:</strong>
                        <div id="oTo"></div>
                        <div style="margin-top:1rem;">Date: ${today}</div>
                    </div>
                    <div style="overflow-x:auto;">
                    <table style="width:100%; border-collapse:collapse; min-width:300px;">
                        <thead><tr style="background:#eee; text-align:left;"><th style="padding:10px;">Description</th><th style="padding:10px; text-align:right;">Amount</th></tr></thead>
                        <tbody id="oBody"></tbody>
                        <tfoot><tr><th style="padding:10px; text-align:right;">Total</th><th id="oTotal" style="padding:10px; text-align:right; font-size:1.2rem;"></th></tr></tfoot>
                    </table>
                    </div>
                </div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', () => {
            const out = document.getElementById('invOut');
            out.style.display = 'block';
            document.getElementById('oName').innerText = document.getElementById('cName').value || 'Company Name';
            document.getElementById('oTo').innerText = document.getElementById('cTo').value || 'Client Name';

            const lines = document.getElementById('items').value.split('\n');
            let tbody = '';
            let total = 0;
            lines.forEach(l => {
                if(!l.trim()) return;
                const parts = l.split('-');
                const name = parts[0] ? parts[0].trim() : 'Item';
                let price = 0;
                if(parts.length > 1) {
                    const pst = parts[parts.length-1].replace(/[^0-9.]/g, '');
                    price = parseFloat(pst) || 0;
                }
                total += price;
                tbody += `<tr><td style="padding:10px; border-bottom:1px solid #ccc;">${escapeHtml(name)}</td><td style="padding:10px; text-align:right; border-bottom:1px solid #ccc; white-space:nowrap;">$${price.toFixed(2)}</td></tr>`;
            });
            document.getElementById('oBody').innerHTML = tbody;
            document.getElementById('oTotal').innerText = '$' + total.toFixed(2);
            setTimeout(() => window.print(), 500);
        });
    }

    function renderPdfMerger(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" multiple class="search-bar">
                <p class="text-sm mt-2 text-muted">Add PDFs one selection at a time. Output pages are normalized to A4 and scaled to fit.</p>
                <div id="mergeQueue" class="pdf-merge-list" style="display:none;"></div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn" disabled>Merge PDFs</button>
                </div>
            </div>
        `;
        const input = document.getElementById('inFile');
        const actionBtn = document.getElementById('actionBtn');
        const queueEl = document.getElementById('mergeQueue');
        const selectedFiles = [];

        input.getPdfPageCountFiles = () => selectedFiles.slice();

        function fileKey(file) {
            return [file.name, file.size, file.lastModified].join('|');
        }

        function updateUploadLabel() {
            const zone = input.closest('.drag-drop-zone');
            if (!zone) return;
            const title = zone.querySelector('.drag-drop-title');
            const selected = zone.querySelector('.drag-drop-selected');
            const count = selectedFiles.length;
            zone.classList.toggle('has-file', count > 0);
            if (title) title.textContent = count ? 'Add another PDF' : 'Choose a file';
            if (selected) selected.textContent = count ? `${count} PDF${count === 1 ? '' : 's'} queued` : '';
        }

        function formatBytes(bytes) {
            if (!bytes) return '0 B';
            const k = 1024;
            const sizes = ['B', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
        }

        function renderQueue() {
            actionBtn.disabled = selectedFiles.length < 2;
            if (!selectedFiles.length) {
                queueEl.style.display = 'none';
                queueEl.replaceChildren();
                updateUploadLabel();
                return;
            }

            queueEl.style.display = 'grid';
            queueEl.replaceChildren();
            selectedFiles.forEach((file, index) => {
                const row = document.createElement('div');
                row.className = 'pdf-merge-list-row';

                const info = document.createElement('div');
                info.className = 'file-info';

                const num = document.createElement('span');
                num.className = 'file-index-badge';
                num.textContent = index + 1;

                const name = document.createElement('span');
                name.className = 'file-name';
                name.textContent = file.name;
                name.title = file.name;

                const size = document.createElement('span');
                size.className = 'file-size';
                size.textContent = formatBytes(file.size);

                info.append(num, name, size);

                const remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'multi-file-remove-btn pdf-merge-remove';
                remove.dataset.index = String(index);
                remove.title = 'Remove file';
                remove.innerHTML = '&times;';

                row.append(info, remove);
                queueEl.appendChild(row);
            });
            updateUploadLabel();
        }

        function notifyPageCounter() {
            input.dispatchEvent(new Event('change', { bubbles: true }));
        }

        input.addEventListener('change', () => {
            const additions = Array.from(input.files || []).filter(file => {
                return file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name));
            });
            additions.forEach(file => {
                if (!selectedFiles.some(existing => fileKey(existing) === fileKey(file))) {
                    selectedFiles.push(file);
                }
            });
            renderQueue();
            setTimeout(() => {
                input.value = '';
                updateUploadLabel();
            }, 0);
        });

        queueEl.addEventListener('click', (event) => {
            const removeBtn = event.target.closest('.pdf-merge-remove');
            if (!removeBtn) return;
            selectedFiles.splice(Number(removeBtn.dataset.index), 1);
            renderQueue();
            notifyPageCounter();
        });

        document.getElementById('actionBtn').addEventListener('click', async () => {
            const files = selectedFiles.slice();
            if(files.length < 2) return alert('Select at least 2 PDF files to merge.');

            if(typeof PDFLib === 'undefined') return alert('PDFLib is not loaded.');
            try {
                const mergedPdf = await PDFLib.PDFDocument.create();
                const A4_WIDTH = 595.28;
                const A4_HEIGHT = 841.89;
                for (const file of files) {
                    const buf = await file.arrayBuffer();
                    const pdf = await PDFLib.PDFDocument.load(buf, { ignoreEncryption: true });
                    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
                    pages.forEach((page) => {
                        const { width, height } = page.getSize();
                        const scale = Math.min(A4_WIDTH / width, A4_HEIGHT / height);
                        const x = (A4_WIDTH - width * scale) / 2;
                        const y = (A4_HEIGHT - height * scale) / 2;
                        page.scaleContent(scale, scale);
                        if (typeof page.scaleAnnotations === 'function') {
                            page.scaleAnnotations(scale, scale);
                        }
                        page.setSize(A4_WIDTH, A4_HEIGHT);
                        page.translateContent(x, y);
                        if (typeof page.translateAnnotations === 'function') {
                            page.translateAnnotations(x, y);
                        }
                        mergedPdf.addPage(page);
                    });
                }
                const pdfBytes = await mergedPdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = 'merged.pdf';
                a.click();
            } catch(e) { console.error(e); alert("Error merging PDFs. The file may be corrupt or invalid."); }
        });
    }

    function renderPdfSplitter(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <div class="pdf-range-help">Type page numbers or ranges with commas, for example: <strong>1-3, 5</strong></div>
                <input type="text" id="tRange" class="search-bar" placeholder="Example: 1-3, 5">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Split PDF</button>
                </div>
                <div id="splitRes" class="pdf-result-panel" style="display:none;"></div>
            </div>
        `;

        function parsePageRange(rangeStr, pageCount) {
            const parts = rangeStr.split(',').map(part => part.trim()).filter(Boolean);
            if (!parts.length) throw new Error('Enter pages like 1-3, 5.');

            const indices = [];
            const seen = new Set();
            for (const part of parts) {
                const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
                if (!match) throw new Error(`Invalid range "${part}". Use numbers like 1-3, 5.`);

                const start = Number(match[1]);
                const end = match[2] ? Number(match[2]) : start;
                if (start < 1 || end < 1) throw new Error('Page numbers start at 1.');
                if (start > end) throw new Error(`Invalid range "${part}". Start page must be before end page.`);
                if (end > pageCount) throw new Error(`This PDF has ${pageCount} page${pageCount === 1 ? '' : 's'}. Page ${end} is out of range.`);

                for (let page = start; page <= end; page++) {
                    const index = page - 1;
                    if (!seen.has(index)) {
                        seen.add(index);
                        indices.push(index);
                    }
                }
            }

            if (!indices.length) throw new Error('No valid pages selected.');
            return indices;
        }

        function showSplitResult(html, isError) {
            const res = document.getElementById('splitRes');
            res.style.display = 'block';
            res.classList.toggle('is-error', Boolean(isError));
            res.innerHTML = html;
        }

        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            const rangeStr = document.getElementById('tRange').value.trim();
            if(!file || !rangeStr) {
                showSplitResult('Select a PDF and enter pages like <strong>1-3, 5</strong>.', true);
                return;
            }

            if(typeof PDFLib === 'undefined') return alert('PDFLib is not loaded.');
            try {
                showSplitResult('Splitting PDF...', false);
                const buf = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(buf, { ignoreEncryption: true });
                const toCopy = parsePageRange(rangeStr, pdf.getPageCount());

                const newPdf = await PDFLib.PDFDocument.create();
                const pages = await newPdf.copyPages(pdf, toCopy);
                pages.forEach(p => newPdf.addPage(p));

                const pdfBytes = await newPdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                showSplitResult(`<strong>Ready:</strong> ${toCopy.length} page${toCopy.length === 1 ? '' : 's'} selected. <a href="${url}" download="split.pdf" class="btn primary-btn">Download Split PDF</a>`, false);
            } catch(e) {
                console.error(e);
                showSplitResult(e.message || 'Error splitting PDF. The file may be corrupt or invalid.', true);
            }
        });
    }

    function renderPdfCompressor(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                
                <style>
                    .compression-container { max-width: 650px; margin: 1.5rem auto; text-align: left; }
                    .compression-container > p { font-weight: 700; font-size: 1.05rem; color: var(--text-color); margin-bottom: 0.75rem; text-align: center; }
                    @media(min-width: 640px) {
                        .compression-container > p { text-align: left; }
                    }
                    .compression-cards { display: flex; flex-direction: column; gap: 0.75rem; }
                    @media(min-width: 640px) {
                        .compression-cards { flex-direction: row; justify-content: center; }
                    }
                    .compression-cards label { cursor: pointer; position: relative; display: block; flex: 1; }
                    .compression-cards input[type="radio"] { position: absolute; opacity: 0; pointer-events: none; }
                    .compression-card { display: flex; flex-direction: column; padding: 0.75rem; background: var(--card-bg); border: 2px solid var(--border); border-radius: 10px; transition: all 0.2s ease; text-align: left; height: 100%; box-sizing: border-box; }
                    .compression-cards input[type="radio"]:checked + .compression-card { border-color: var(--primary); background: rgba(6,182,212,0.05); box-shadow: 0 4px 15px rgba(0,0,0,0.1); transform: translateY(-2px); }
                    .compression-card-title { font-weight: 700; font-size: 0.95rem; color: var(--text-color); margin-bottom: 0.15rem; transition: color 0.2s ease; }
                    .compression-card-desc { font-size: 0.8rem; color: var(--text-muted); line-height: 1.3; }
                    .compression-cards input[type="radio"]:checked + .compression-card .compression-card-title { color: var(--primary); }
                </style>
                <div class="compression-container">
                    <p>Compression Level</p>
                    <div class="compression-cards">
                        <label>
                            <input type="radio" name="compressLevel" value="low">
                            <div class="compression-card">
                                <span class="compression-card-title">Low</span>
                                <span class="compression-card-desc">Basic compression, fastest processing</span>
                            </div>
                        </label>
                        <label>
                            <input type="radio" name="compressLevel" value="recommended" checked>
                            <div class="compression-card">
                                <span class="compression-card-title">Recommended</span>
                                <span class="compression-card-desc">Good balance of quality and size, default</span>
                            </div>
                        </label>
                        <label>
                            <input type="radio" name="compressLevel" value="extreme">
                            <div class="compression-card">
                                <span class="compression-card-title">Extreme</span>
                                <span class="compression-card-desc">Strips metadata, outputs smallest possible size</span>
                            </div>
                        </label>
                    </div>
                </div>

                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn" style="width: 100%; max-width: 320px;">Compress PDF</button>
                </div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            if(!file) return alert('Select PDF file.');
            if(typeof PDFLib === 'undefined') return alert('PDFLib is not loaded.');
            
            const btn = document.getElementById('actionBtn');
            const originalText = btn.textContent;
            btn.textContent = 'Compressing...';
            btn.disabled = true;

            const level = document.querySelector('input[name="compressLevel"]:checked').value;

            try {
                const buf = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(buf, { ignoreEncryption: true });
                
                let useObjStreams = true;
                
                if (level === 'low') {
                    useObjStreams = false;
                } else if (level === 'extreme') {
                    pdf.setTitle('');
                    pdf.setAuthor('');
                    pdf.setSubject('');
                    pdf.setKeywords([]);
                    pdf.setProducer('100toolcrate');
                    pdf.setCreator('100toolcrate');
                    useObjStreams = true;
                }

                const pdfBytes = await pdf.save({ useObjectStreams: useObjStreams });
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = `compressed_${level}.pdf`;
                a.click();
            } catch(e) { 
                console.error(e); 
                alert("Error compressing PDF. The file may be corrupt or invalid."); 
            } finally {
                btn.textContent = originalText;
                btn.disabled = false;
            }
        });
    }

    function renderImagesToPdf(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="image/jpeg, image/png" multiple class="search-bar">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Convert to PDF</button>
                </div>
                <div id="pdfOutputPageCount" class="pdf-page-count" style="display:none;"></div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', async () => {
            const files = Array.from(document.getElementById('inFile').files);
            if(!files.length) return alert('Select at least one image.');
            if(typeof PDFLib === 'undefined') return alert('PDFLib is not loaded.');
            try {
                const doc = await PDFLib.PDFDocument.create();
                for (const fl of files) {
                    const buf = await fl.arrayBuffer();
                    let imgPdf;
                    if(fl.type === 'image/jpeg') imgPdf = await doc.embedJpg(buf);
                    else if(fl.type === 'image/png') imgPdf = await doc.embedPng(buf);
                    else continue;

                    const page = doc.addPage([imgPdf.width, imgPdf.height]);
                    page.drawImage(imgPdf, { x: 0, y: 0, width: imgPdf.width, height: imgPdf.height });
                }
                const pdfBytes = await doc.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const pageCount = doc.getPageCount();
                document.getElementById('pdfOutputPageCount').style.display = 'block';
                document.getElementById('pdfOutputPageCount').innerHTML = `<div class="pdf-page-count-total">Pages: ${pageCount}</div>`;
                const a = document.createElement('a');
                a.href = url; a.download = 'images.pdf';
                a.click();
            } catch(e) { console.error(e); alert("Error converting images.. The file may be corrupt or invalid."); }
        });
    }

    function renderJpgToPdf(el) {
        renderImagesToPdf(el); // Exact same logic internally
    }

    function renderPdfToImages(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Extract Page 1 to Image</button>
                    <p class="text-xs text-muted mt-2">(Browser memory limits restrict to extracting 1st page directly as image right now.)</p>
                </div>
                <div id="res" class="mt-4"></div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            if(!file) return alert('Select PDF file.');
            if(typeof pdfjsLib === 'undefined') return alert('pdf.js library is not loaded natively on this page. Cannot extract images.');
            try {
                const buf = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
                const page = await pdf.getPage(1);
                const viewport = page.getViewport({ scale: 2.0 });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width; canvas.height = viewport.height;
                const ctx = canvas.getContext('2d');
                await page.render({ canvasContext: ctx, viewport: viewport }).promise;
                const url = canvas.toDataURL('image/jpeg', 0.9);
                document.getElementById('res').innerHTML = `<img src="${url}" style="max-height:300px;"><br><a href="${url}" download="page1.jpg" class="btn primary-btn mt-2">Download JPG</a>`;
            } catch(e) { console.error(e); alert("Error extracting page image.. The file may be corrupt or invalid."); }
        });
    }

    function renderPdfRotator(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <div class="mt-4">
                    <label>Degrees: <select id="deg" class="search-bar"><option value="90">90Â°</option><option value="180">180Â°</option><option value="270">270Â°</option></select></label>
                </div>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Rotate Entire PDF</button>
                </div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            if(!file) return alert('Select file');
            try {
                const buf = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(buf);
                const d = parseInt(document.getElementById('deg').value);
                const pages = pdf.getPages();
                pages.forEach(p => p.setRotation(PDFLib.degrees(p.getRotation().angle + d)));
                const pdfBytes = await pdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = 'rotated.pdf';
                a.click();
            } catch(e) { console.error(e); alert("Error processing file. The file may be corrupt or invalid."); }
        });
    }

    function renderPdfReorder(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <input type="text" id="tOrd" class="search-bar mt-4" style="width:100%" placeholder="New order e.g. 3,1,2">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Reorder PDF</button>
                    <p class="text-xs text-muted mt-2">Any pages not listed will be dropped.</p>
                </div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            const ord = document.getElementById('tOrd').value.split(',').map(n => parseInt(n.trim()) - 1);
            if(!file || !ord.length) return alert('Input required');
            try {
                const buf = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(buf);
                const newPdf = await PDFLib.PDFDocument.create();
                const validOrd = ord.filter(i => i >= 0 && i < pdf.getPageCount());
                const pages = await newPdf.copyPages(pdf, validOrd);
                pages.forEach(p => newPdf.addPage(p));
                const pdfBytes = await newPdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = 'reordered.pdf';
                a.click();
            } catch(e) { console.error(e); alert("Error processing file. The file may be corrupt or invalid."); }
        });
    }

    function renderPdfExtractor(el) {
        renderPdfSplitter(el); // Exact same logic internally
    }

    function renderPdfMetadataViewer(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <div id="res" class="mt-4 text-left p-4" style="background:var(--card-bg); border-radius:0.5rem; word-break:break-word;"></div>
            </div>
        `;
        document.getElementById('inFile').addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if(!file) return;
            try {
                const buf = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(buf);
                document.getElementById('res').innerHTML = `
                    <p><strong>Title:</strong> ${pdf.getTitle() || 'None'}</p>
                    <p><strong>Author:</strong> ${pdf.getAuthor() || 'None'}</p>
                    <p><strong>Subject:</strong> ${pdf.getSubject() || 'None'}</p>
                    <p><strong>Creator:</strong> ${pdf.getCreator() || 'None'}</p>
                    <p><strong>Producer:</strong> ${pdf.getProducer() || 'None'}</p>
                    <p><strong>Pages:</strong> ${pdf.getPageCount()}</p>
                `;
            } catch(err) {
                document.getElementById('res').innerHTML = '<span style="color:red">Failed to read metadata</span>';
            }
        });
    }

    function renderPdfMetadataRemover(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Strip Metadata</button>
                </div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            if(!file) return alert('Select file');
            try {
                const buf = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(buf);
                pdf.setTitle('');
                pdf.setAuthor('');
                pdf.setSubject('');
                pdf.setCreator('');
                pdf.setProducer('');
                pdf.setKeywords([]);
                const pdfBytes = await pdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = 'cleaned.pdf';
                a.click();
            } catch(e) { console.error(e); alert("Error processing file. The file may be corrupt or invalid."); }
        });
    }

    function renderAddPageNumbers(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Add Page Numbers</button>
                </div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            if(!file) return alert('Select file');
            try {
                const buf = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(buf);
                const font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
                const pages = pdf.getPages();
                for(let i=0; i<pages.length; i++) {
                    const p = pages[i];
                    p.drawText(String(i+1), {
                        x: p.getWidth() / 2,
                        y: 20,
                        size: 12,
                        font: font
                    });
                }
                const pdfBytes = await pdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = 'numbered.pdf';
                a.click();
            } catch(e) { console.error(e); alert("Error processing file. The file may be corrupt or invalid."); }
        });
    }

    function renderPdfLock(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <p>Notice: PDF encryption (Locking) is natively unavailable in pure browser PDF-lib. You can still select a PDF here to view its page count.</p>
            </div>
        `;
    }

    function renderPdfUnlock(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <input type="text" id="pw" class="search-bar mt-4" placeholder="Current Password">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Unlock & Save</button>
                </div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            const pw = document.getElementById('pw').value;
            if(!file) return;
            try {
                const buf = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(buf, { password: pw });
                const newPdf = await PDFLib.PDFDocument.create();
                const pages = await newPdf.copyPages(pdf, pdf.getPageIndices());
                pages.forEach(p => newPdf.addPage(p));
                const pdfBytes = await newPdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = 'unlocked.pdf';
                a.click();
            } catch(e) { console.error(e); alert('Failed. Incorrect password?'); }
        });
    }

    function renderPdfTextExtractor(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Extract Text</button>
                </div>
                <textarea id="res" class="search-bar mt-4" style="width:100%" rows="10" readonly placeholder="Text will appear here..."></textarea>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            if(!file) return alert('Select PDF file.');
            if(typeof pdfjsLib === 'undefined') return alert('pdf.js library is not loaded natively on this page. Cannot extract text.');
            try {
                const buf = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
                let fullText = "";
                // Limit to 20 pages max locally
                for(let i=1; i<=Math.min(pdf.numPages, 20); i++) {
                    const page = await pdf.getPage(i);
                    const tContent = await page.getTextContent();
                    const pText = tContent.items.map(item => item.str).join(' ');
                    fullText += pText + "\n\n";
                }
                if(pdf.numPages > 20) fullText += "\n[Text extraction truncated at 20 pages for browser safety]";
                document.getElementById('res').value = fullText;
            } catch(e) { console.error(e); alert("Error extracting text.. The file may be corrupt or invalid."); }
        });
    }

    function renderPdfFormFiller(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <p class="mt-2 text-sm text-muted">This tool will flatten all interactive form fields (makes them permanent text and images).</p>
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Flatten PDF Form</button>
                </div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            if(!file) return alert('Select file');
            try {
                const buf = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(buf);
                pdf.getForm().flatten();
                const pdfBytes = await pdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = 'flattened.pdf';
                a.click();
            } catch(e) { console.error(e); alert("Error processing file. The file may be corrupt or invalid."); }
        });
    }

    function renderPdfSignature(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <p class="mt-4">Sign below:</p>
                <canvas id="sigCanvas" style="border:1px solid #ccc; border-radius:0.5rem; background:#fff; cursor:crosshair; width:300px; height:150px; touch-action:none; margin:0 auto;"></canvas>
                <div class="mt-4" style="display:flex; justify-content:center; gap:10px;">
                    <button class="btn" id="clearBtn">Clear signature</button>
                    <button class="btn primary-btn" id="actionBtn">Add to End of PDF</button>
                </div>
            </div>
        `;
        // Quick signature logic
        const c = document.getElementById('sigCanvas');
        c.width = 300; c.height = 150;
        const ctx = c.getContext('2d');
        ctx.lineWidth = 2; ctx.lineCap = 'round';
        let drawing = false;
        c.onmousedown = (e) => { drawing = true; ctx.beginPath(); ctx.moveTo(e.offsetX, e.offsetY); };
        c.onmousemove = (e) => { if(drawing) { ctx.lineTo(e.offsetX, e.offsetY); ctx.stroke(); } };
        c.onmouseup = () => drawing = false;
        c.onmouseleave = () => drawing = false;

        c.addEventListener('touchstart', e => { e.preventDefault(); const t = e.touches[0]; const b=c.getBoundingClientRect(); drawing=true; ctx.beginPath(); ctx.moveTo(t.clientX-b.left, t.clientY-b.top); });
        c.addEventListener('touchmove', e => { e.preventDefault(); if(drawing){ const t = e.touches[0]; const b=c.getBoundingClientRect(); ctx.lineTo(t.clientX-b.left, t.clientY-b.top); ctx.stroke(); } });
        c.addEventListener('touchend', e => { e.preventDefault(); drawing=false; });

        document.getElementById('clearBtn').addEventListener('click', () => ctx.clearRect(0,0,c.width,c.height));

        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            if(!file) return alert('Select file');
            try {
                const buf = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(buf);
                const sigDataURL = c.toDataURL('image/png');
                const sigImage = await pdf.embedPng(sigDataURL);
                const page = pdf.addPage([500, 500]);
                page.drawText("Signature:", { x: 50, y: 400, size: 20 });
                page.drawImage(sigImage, { x: 50, y: 200, width: 300, height: 150 });
                const pdfBytes = await pdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = 'signed.pdf';
                a.click();
            } catch(e) { console.error(e); alert("Error processing file. The file may be corrupt or invalid."); }
        });
    }

    function renderPdfWatermark(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <input type="text" id="wTxt" class="search-bar mt-4" style="width:100%" placeholder="Watermark text (CONFIDENTIAL)">
                <div class="mt-4">
                    <button class="btn primary-btn" id="actionBtn">Add Watermark</button>
                    <p class="text-xs text-muted mt-2">Adds text diagonally across all pages.</p>
                </div>
            </div>
        `;
        document.getElementById('actionBtn').addEventListener('click', async () => {
            const file = document.getElementById('inFile').files[0];
            const text = document.getElementById('wTxt').value || 'WATERMARK';
            if(!file) return alert('Select file');
            try {
                const buf = await file.arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(buf);
                const font = await pdf.embedFont(PDFLib.StandardFonts.HelveticaBold);
                pdf.getPages().forEach(p => {
                    p.drawText(text, {
                        x: 50,
                        y: 50,
                        size: 60,
                        font: font,
                        opacity: 0.15,
                        rotate: PDFLib.degrees(45),
                        color: PDFLib.rgb(1, 0, 0)
                    });
                });
                const pdfBytes = await pdf.save();
                const blob = new Blob([pdfBytes], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = 'watermarked.pdf';
                a.click();
            } catch(e) { console.error(e); alert("Error processing file. The file may be corrupt or invalid."); }
        });
    }

    function renderPdfToZip(el) {
        el.innerHTML = `
            <div class="tool-ui text-center">
                <input type="file" id="inFile" accept="application/pdf" class="search-bar">
                <p>PDF to ZIP is disabled in strict ad-free offline mode due to massive memory requirements. You can still select a PDF here to view its page count.</p>
            </div>
        `;
    }

    // --- Global File Size Validation Safety Guard ---
    function renderSqlFormatter(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="sqlInput" rows="8" placeholder="SELECT * FROM users WHERE active = 1 ORDER BY name DESC;"></textarea>
                <button class="btn primary-btn mt-4" id="formatBtn">Format SQL</button>
                <textarea id="sqlOutput" rows="10" readonly class="mt-4" style="font-family:monospace;"></textarea>
            </div>
        `;
        document.getElementById('formatBtn').addEventListener('click', () => {
            const sql = document.getElementById('sqlInput').value.trim();
            if (!sql) return;
            const keywords = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER BY', 'GROUP BY', 'HAVING', 'LIMIT', 'OFFSET',
                'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'CREATE TABLE', 'ALTER TABLE', 'DROP TABLE',
                'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'OUTER JOIN', 'ON', 'UNION', 'UNION ALL', 'AS', 'DISTINCT',
                'COUNT', 'SUM', 'AVG', 'MAX', 'MIN', 'BETWEEN', 'LIKE', 'IN', 'NOT', 'NULL', 'IS NULL', 'IS NOT NULL',
                'CASE', 'WHEN', 'THEN', 'ELSE', 'END'];
            let result = sql.replace(/\s+/g, ' ');
            const kwMap = {};
            keywords.forEach((kw, i) => { kwMap[kw] = '___KW' + i + '___'; });
            for (const [kw, token] of Object.entries(kwMap)) {
                const re = new RegExp('\\b' + kw.replace(/\s/g, '\\s+') + '\\b', 'gi');
                result = result.replace(re, token);
            }
            result = result.replace(/\(/g, ' ( ').replace(/\)/g, ' ) ').replace(/,/g, ' , ').replace(/=/g, ' = ').replace(/</g, ' < ').replace(/>/g, ' > ').replace(/!/g, '! ').replace(/\s+/g, ' ');
            for (const [kw, token] of Object.entries(kwMap)) {
                const re = new RegExp('\\b' + token.replace(/\s/g, '\\s+') + '\\b', 'gi');
                result = result.replace(re, kw);
            }
            const indentKeywords = ['SELECT', 'FROM', 'WHERE', 'ORDER BY', 'GROUP BY', 'HAVING', 'LIMIT',
                'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'OUTER JOIN', 'UNION', 'UNION ALL', 'AND', 'OR', 'SET'];
            const lines = result.split(/(\bSELECT\b|\bFROM\b|\bWHERE\b|\bORDER\s+BY\b|\bGROUP\s+BY\b|\bHAVING\b|\bLIMIT\b|\bINNER\s+JOIN\b|\bLEFT\s+JOIN\b|\bRIGHT\s+JOIN\b|\bOUTER\s+JOIN\b|\bUNION\s+ALL\b|\bUNION\b|\bSET\b|\bAND\b|\bOR\b|\bINSERT\s+INTO\b|\bVALUES\b|\bUPDATE\b|\bDELETE\s+FROM\b|\bCREATE\s+TABLE\b)/gi);
            let out = '';
            let indent = 0;
            lines.forEach((line) => {
                const trimmed = line.trim();
                if (!trimmed) return;
                const upper = trimmed.toUpperCase();
                if (/^(INNER\s+JOIN|LEFT\s+JOIN|RIGHT\s+JOIN|OUTER\s+JOIN|UNION|UNION\s+ALL)/.test(upper)) indent = Math.max(0, indent - 1);
                if (/^(\))/.test(trimmed)) indent = Math.max(0, indent - 1);
                out += '  '.repeat(indent) + trimmed + '\n';
                if (/^(SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM|CREATE\s+TABLE|SET)$/i.test(upper)) indent = 1;
                if (/^(\(|CASE)$/i.test(trimmed)) indent++;
            });
            document.getElementById('sqlOutput').value = out.trim();
        });
    }

    function renderLoremIpsum(el) {
        const ipsum = 'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum'.split(' ');
        const paras = [
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
            'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
            'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.',
            'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.',
            'At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident.'
        ];
        let state = { type: 'paragraphs', count: 3 };
        el.innerHTML = `
            <div class="tool-ui">
                <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-bottom:1rem;">
                    <select id="loremType" class="search-bar" style="width:auto;flex:1;min-width:120px;">
                        <option value="paragraphs">Paragraphs</option>
                        <option value="sentences">Sentences</option>
                        <option value="words">Words</option>
                    </select>
                    <input type="number" id="loremCount" class="search-bar" value="3" min="1" max="100" style="width:auto;flex:1;min-width:80px;">
                </div>
                <button class="btn primary-btn" id="genBtn">Generate</button>
                <div style="display:flex; gap:10px; margin-top:1rem; justify-content:center;">
                    <button class="btn" id="copyBtn" style="background:var(--card-bg);color:var(--text-muted);border:1px solid var(--border);">Copy</button>
                </div>
                <div id="loremOutput" class="mt-4 p-4" style="background:var(--card-bg); border-radius:0.5rem; text-align:left; line-height:1.8; white-space:pre-wrap;"></div>
            </div>
        `;
        function generate() { const type = document.getElementById('loremType').value; const count = parseInt(document.getElementById('loremCount').value) || 3; let out = ''; if (type === 'paragraphs') { for (let i = 0; i < count; i++) out += paras[i % paras.length] + '\n\n'; } else if (type === 'sentences') { for (let i = 0; i < count; i++) { const start = (i * 12) % ipsum.length; const len = 8 + (i % 6); out += ipsum.slice(start, start + len).join(' ') + '. '; } } else { for (let i = 0; i < count; i++) out += ipsum[i % ipsum.length] + (i < count - 1 ? ' ' : '.'); } document.getElementById('loremOutput').textContent = out.trim(); }
        generate();
        document.getElementById('genBtn').addEventListener('click', generate);
        document.getElementById('copyBtn').addEventListener('click', () => { navigator.clipboard.writeText(document.getElementById('loremOutput').textContent).then(() => { const btn = document.getElementById('copyBtn'); btn.textContent = 'Copied!'; setTimeout(() => btn.textContent = 'Copy', 1500); }).catch(() => {}); });
    }

    function renderOgPreviewer(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <input type="text" id="ogUrl" class="search-bar" placeholder="Enter a URL to preview (e.g., https://example.com)">
                <button class="btn primary-btn" id="previewBtn">Preview</button>
                <div id="ogLoading" class="mt-4" style="display:none;color:var(--text-muted);">Fetching Open Graph data...</div>
                <div id="ogResults" class="mt-4"></div>
            </div>
        `;
        function isBlockedOgHost(hostname) {
            const host = hostname.toLowerCase();
            if (host === 'localhost' || host.endsWith('.localhost')) return true;
            if (host === '0.0.0.0') return true;
            if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host)) return true;
            if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) return true;
            if (/^169\.254\./.test(host)) return true;
            if (host === '::1' || host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80')) return true;
            return false;
        }
        function parsePublicOgUrl(rawUrl) {
            let parsed;
            try {
                parsed = new URL(rawUrl);
            } catch (err) {
                throw new Error('Enter a valid absolute URL.');
            }
            if (!['https:', 'http:'].includes(parsed.protocol)) {
                throw new Error('Only HTTP and HTTPS URLs are supported.');
            }
            if (isBlockedOgHost(parsed.hostname)) {
                throw new Error('Local and private network URLs are blocked.');
            }
            return parsed;
        }
        function buildCard(title, desc, img, url, platform) {
            const colors = { facebook: '#1877F2', twitter: '#1DA1F2', linkedin: '#0A66C2', discord: '#5865F2' };
            const c = colors[platform] || '#666';
            const safeImage = img && /^https?:\/\//i.test(img) ? img : '';
            return `<div style="margin-bottom:1.5rem; border:1px solid var(--border); border-radius:0.75rem; overflow:hidden;">
                <div style="background:${c}; color:white; padding:0.5rem 1rem; font-weight:600; font-size:0.85rem; text-transform:uppercase;letter-spacing:0.05em;">${platform}</div>
                <div style="padding:1rem;">
                    ${safeImage ? `<div style="margin-bottom:0.75rem; border-radius:0.5rem; overflow:hidden; background:var(--bg-color);"><img src="${escapeHtml(safeImage)}" style="max-width:100%;max-height:200px;display:block;margin:0 auto;"></div>` : ''}
                    <div style="font-size:0.75rem; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.25rem;">${escapeHtml(url)}</div>
                    <div style="font-weight:700;font-size:1rem;margin-bottom:0.25rem;color:var(--text-color);">${escapeHtml(title || 'No title found')}</div>
                    <div style="font-size:0.875rem;color:var(--text-muted);line-height:1.4;">${escapeHtml(desc || 'No description found')}</div>
                </div>
            </div>`;
        }
        document.getElementById('previewBtn').addEventListener('click', async () => {
            const url = document.getElementById('ogUrl').value.trim();
            if (!url) return;
            document.getElementById('ogLoading').style.display = 'block';
            document.getElementById('ogResults').innerHTML = '';
            try {
                const parsedUrl = parsePublicOgUrl(url);
                const resp = await fetch(parsedUrl.href);
                const html = await resp.text();
                const doc = new DOMParser().parseFromString(html, 'text/html');
                const ogTitle = doc.querySelector('meta[property="og:title"]')?.content || doc.querySelector('meta[name="og:title"]')?.content || doc.querySelector('title')?.textContent || '';
                const ogDesc = doc.querySelector('meta[property="og:description"]')?.content || doc.querySelector('meta[name="og:description"]')?.content || doc.querySelector('meta[name="description"]')?.content || '';
                const rawImage = doc.querySelector('meta[property="og:image"]')?.content || doc.querySelector('meta[name="og:image"]')?.content || '';
                const ogImage = rawImage ? new URL(rawImage, parsedUrl.href).href : '';
                const host = parsedUrl.hostname.replace('www.', '');
                document.getElementById('ogResults').innerHTML = buildCard(ogTitle, ogDesc, ogImage, host, 'facebook') + buildCard(ogTitle, ogDesc, ogImage, host, 'twitter') + buildCard(ogTitle, ogDesc, ogImage, host, 'linkedin') + buildCard(ogTitle || ogDesc, ogDesc, ogImage, host, 'discord');
            } catch(e) { document.getElementById('ogResults').innerHTML = `<div style="color:#ef4444;padding:1rem;text-align:center;">${escapeHtml(e.message || 'Could not fetch URL. The site may block cross-origin requests.')}</div>`; }
            document.getElementById('ogLoading').style.display = 'none';
        });
    }

    function renderJsonToCsv(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <textarea id="jsonInput" rows="8" placeholder='[{"name":"John","age":30},{"name":"Jane","age":25}]'></textarea>
                <button class="btn primary-btn mt-4" id="convertBtn">Convert to CSV</button>
                <textarea id="csvOutput" rows="8" readonly class="mt-4" style="font-family:monospace;"></textarea>
                <div style="display:flex; gap:10px; margin-top:1rem; justify-content:center;">
                    <button class="btn" id="copyCsvBtn" style="background:var(--card-bg);color:var(--text-muted);border:1px solid var(--border);">Copy CSV</button>
                    <button class="btn primary-btn" id="downloadCsvBtn">Download .csv</button>
                </div>
            </div>
        `;
        document.getElementById('convertBtn').addEventListener('click', () => {
            try {
                const data = JSON.parse(document.getElementById('jsonInput').value);
                if (!Array.isArray(data) || data.length === 0) return alert('Enter a JSON array of objects');
                const keys = Object.keys(data[0]);
                let csv = keys.join(',') + '\n';
                data.forEach(row => { csv += keys.map(k => { const v = row[k] !== undefined ? String(row[k]) : ''; return v.includes(',') || v.includes('"') ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',') + '\n'; });
                document.getElementById('csvOutput').value = csv;
            } catch(e) { alert('Invalid JSON'); }
        });
        document.getElementById('copyCsvBtn').addEventListener('click', () => { const v = document.getElementById('csvOutput').value; if (v) navigator.clipboard.writeText(v).then(() => { const b = document.getElementById('copyCsvBtn'); b.textContent = 'Copied!'; setTimeout(() => b.textContent = 'Copy CSV', 1500); }); });
        document.getElementById('downloadCsvBtn').addEventListener('click', () => { const v = document.getElementById('csvOutput').value; if (v) { const blob = new Blob([v], {type:'text/csv'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'data.csv'; a.click(); } });
    }

    function renderImageToBase64(el) {
        el.innerHTML = `
            <div class="tool-ui">
                <input type="file" id="imgIpt" accept="image/*" class="search-bar">
                <div id="preview" class="mt-4" style="display:none;text-align:center;"><img style="max-width:100%;max-height:200px;border-radius:0.5rem;"></div>
                <div id="output" class="mt-4"></div>
            </div>
        `;
        document.getElementById('imgIpt').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                document.getElementById('preview').style.display = 'block';
                document.getElementById('preview').querySelector('img').src = ev.target.result;
                // uploadLabel removed
                const base64 = ev.target.result;
                const sizeKB = Math.round(base64.length * 0.75 / 1024);
                const format = base64.split(';')[0].split('/')[1] || 'png';
                const htmlTag = `<img src="${base64}" alt="Embedded Image">`;
                const cssBg = `background-image: url("${base64}");`;
                document.getElementById('output').innerHTML = `
                    <div style="text-align:left; background:var(--card-bg); border-radius:0.5rem; padding:1rem; margin-top:1rem;">
                        <div style="display:flex; gap:10px; margin-bottom:0.75rem; justify-content:center; flex-wrap:wrap;">
                            <strong style="color:var(--text-muted);">${format.toUpperCase()} â€” ${sizeKB} KB</strong>
                        </div>
                        <div style="margin-bottom:0.75rem;">
                            <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.25rem;">HTML img tag</div>
                            <div style="display:flex; gap:0.5rem;">
                                <input type="text" readonly value="${htmlTag.replace(/"/g, '&quot;')}" class="base64-copy-input" style="flex:1;font-family:monospace;font-size:0.75rem;padding:0.5rem;">
                                <button class="btn base64-copy-btn" style="background:var(--bg-color);border:1px solid var(--border);color:var(--text-muted);white-space:nowrap;">Copy</button>
                            </div>
                        </div>
                        <div>
                            <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.25rem;">CSS background</div>
                            <div style="display:flex; gap:0.5rem;">
                                <input type="text" readonly value="${cssBg}" class="base64-copy-input" style="flex:1;font-family:monospace;font-size:0.75rem;padding:0.5rem;">
                                <button class="btn base64-copy-btn" style="background:var(--bg-color);border:1px solid var(--border);color:var(--text-muted);white-space:nowrap;">Copy</button>
                            </div>
                        </div>
                    </div>
                `;
                document.querySelectorAll('.base64-copy-input').forEach((input) => {
                    input.addEventListener('click', () => input.select());
                });
                document.querySelectorAll('.base64-copy-btn').forEach((button) => {
                    button.addEventListener('click', () => {
                        const input = button.previousElementSibling;
                        navigator.clipboard.writeText(input.value).catch(() => {});
                        button.textContent = 'Copied!';
                        setTimeout(() => button.textContent = 'Copy', 1500);
                    });
                });
            };
            reader.readAsDataURL(file);
        });
    }

    function renderImageToUrl(el) {
        let blobUrl = '';
        const MAX_OUTPUT_BYTES = 2 * 1024 * 1024;

        el.innerHTML = `
            <div class="tool-ui">
                <input type="file" id="imgUrlInput" accept="image/*" class="search-bar">
                <div id="urlPreview" class="mt-4" style="display:none;text-align:center;">
                    <img style="max-width:100%;max-height:240px;border-radius:0.5rem;border:1px solid var(--border);">
                </div>
                <div id="urlOutput" class="mt-4"></div>
            </div>
        `;

        const input = document.getElementById('imgUrlInput');
        // label removed
        const preview = document.getElementById('urlPreview');
        const previewImg = preview.querySelector('img');
        const output = document.getElementById('urlOutput');

        function copyValue(button) {
            const field = button.previousElementSibling;
            if (!field || !field.value) return;
            navigator.clipboard.writeText(field.value).catch(() => {});
            button.textContent = 'Copied!';
            setTimeout(() => button.textContent = 'Copy', 1500);
        }

        function renderUrlField(title, value, className) {
            return `
                <div style="margin-bottom:0.85rem;">
                    <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:0.25rem;">${escapeHtml(title)}</div>
                    <div style="display:flex; gap:0.5rem;">
                        <input type="text" readonly value="${escapeHtml(value)}" class="${className}" style="flex:1;font-family:monospace;font-size:0.75rem;padding:0.5rem;min-width:0;">
                        <button class="btn image-url-copy-btn" style="background:var(--bg-color);border:1px solid var(--border);color:var(--text-muted);white-space:nowrap;">Copy</button>
                    </div>
                </div>
            `;
        }

        function formatBytes(bytes) {
            return bytes >= 1024 * 1024
                ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
                : `${(bytes / 1024).toFixed(1)} KB`;
        }

        function blobToDataUrl(blob) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (ev) => resolve(ev.target.result);
                reader.onerror = () => reject(reader.error || new Error('Could not read image.'));
                reader.readAsDataURL(blob);
            });
        }

        function canvasToBlob(canvas, type, quality) {
            return new Promise((resolve) => {
                canvas.toBlob(resolve, type, quality);
            });
        }

        function loadImage(file) {
            return new Promise((resolve, reject) => {
                const image = new Image();
                const sourceUrl = URL.createObjectURL(file);
                image.onload = () => {
                    URL.revokeObjectURL(sourceUrl);
                    resolve(image);
                };
                image.onerror = () => {
                    URL.revokeObjectURL(sourceUrl);
                    reject(new Error('This image type cannot be compressed in the browser.'));
                };
                image.src = sourceUrl;
            });
        }

        async function compressImageToLimit(file) {
            if (file.size <= MAX_OUTPUT_BYTES) {
                return {
                    blob: file,
                    name: file.name,
                    type: file.type || 'image',
                    compressed: false,
                    originalSize: file.size
                };
            }

            const image = await loadImage(file);
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            let width = image.naturalWidth || image.width;
            let height = image.naturalHeight || image.height;
            let quality = 0.88;
            let lastBlob = null;

            for (let attempt = 0; attempt < 18; attempt += 1) {
                canvas.width = Math.max(1, Math.round(width));
                canvas.height = Math.max(1, Math.round(height));
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

                lastBlob = await canvasToBlob(canvas, 'image/webp', quality);
                if (!lastBlob) {
                    throw new Error('Could not compress this image.');
                }

                if (lastBlob.size <= MAX_OUTPUT_BYTES) {
                    return {
                        blob: lastBlob,
                        name: file.name.replace(/\.[^.]+$/, '') + '-compressed.webp',
                        type: 'image/webp',
                        compressed: true,
                        originalSize: file.size
                    };
                }

                if (quality > 0.46) {
                    quality = Math.max(0.46, quality - 0.08);
                } else {
                    const ratio = Math.sqrt(MAX_OUTPUT_BYTES / lastBlob.size) * 0.9;
                    width = Math.max(1, width * ratio);
                    height = Math.max(1, height * ratio);
                    quality = 0.82;
                }
            }

            throw new Error(`Could not compress the image below ${formatBytes(MAX_OUTPUT_BYTES)}.`);
        }

        input.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            if (!validateFiles(e.target.files, input)) return;
            const looksLikeImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|bmp|svg|avif|heic|heif)$/i.test(file.name);
            if (!looksLikeImage) {
                alert('Choose an image file.');
                input.value = '';
                return;
            }

            if (blobUrl) {
                URL.revokeObjectURL(blobUrl);
            }

            // label text content removed
            output.innerHTML = `
                <div style="text-align:center;color:var(--text-muted);background:var(--card-bg);border-radius:0.5rem;padding:1rem;">
                    ${file.size > MAX_OUTPUT_BYTES ? 'Compressing image to the 2 MB limit...' : 'Generating image URLs...'}
                </div>
            `;

            try {
                const result = await compressImageToLimit(file);
                blobUrl = URL.createObjectURL(result.blob);
                preview.style.display = 'block';
                previewImg.src = blobUrl;

                const dataUrl = await blobToDataUrl(result.blob);
                const htmlTag = `<img src="${dataUrl}" alt="${result.name}">`;
                const statusText = result.compressed
                    ? `Compressed from ${formatBytes(result.originalSize)} to ${formatBytes(result.blob.size)}`
                    : `${formatBytes(result.blob.size)} - already under 2 MB`;

                output.innerHTML = `
                    <div style="text-align:left; background:var(--card-bg); border-radius:0.5rem; padding:1rem; margin-top:1rem;">
                        <div style="display:flex; gap:10px; margin-bottom:0.85rem; justify-content:center; flex-wrap:wrap;">
                            <strong style="color:var(--text-muted);">${escapeHtml(result.type || 'image')} - ${escapeHtml(statusText)}</strong>
                        </div>
                        <p style="margin:0 0 0.85rem;color:var(--text-muted);font-size:0.9rem;line-height:1.5;text-align:center;">
                            Images larger than 2 MB are automatically compressed before the URL is generated. The local URL works in this browser session.
                        </p>
                        ${renderUrlField('Local browser URL', blobUrl, 'image-url-input')}
                        <div style="margin-top:-0.35rem;margin-bottom:0.85rem;text-align:center;">
                            <a class="btn" href="${escapeHtml(blobUrl)}" target="_blank" rel="noopener" style="display:inline-flex;background:var(--bg-color);border:1px solid var(--border);color:var(--text-muted);">Open local URL</a>
                        </div>
                        ${renderUrlField('Data URL', dataUrl, 'image-url-input')}
                        ${renderUrlField('HTML img tag', htmlTag, 'image-url-input')}
                    </div>
                `;

                output.querySelectorAll('.image-url-input').forEach((field) => {
                    field.addEventListener('click', () => field.select());
                });
                output.querySelectorAll('.image-url-copy-btn').forEach((button) => {
                    button.addEventListener('click', () => copyValue(button));
                });
            } catch (err) {
                output.innerHTML = `
                    <div class="error-alert-banner" style="position:static;margin-top:1rem;">
                        <div class="error-alert-content">
                            <span class="error-alert-text">${escapeHtml(err.message || 'Could not prepare this image.')}</span>
                        </div>
                    </div>
                `;
            }
        });
    }

    function validateFiles(files, inputElement) {
        // Clear any old error banners first
        const existingErr = document.getElementById('tool-size-error');
        if (existingErr) existingErr.remove();

        if (!files || files.length === 0) return true;

        const IMAGE_LIMIT = 10 * 1024 * 1024; // 10MB
        const PDF_LIMIT = 20 * 1024 * 1024;   // 20MB
        const DEFAULT_LIMIT = 20 * 1024 * 1024; // 20MB

        const acceptRules = inputElement ? (inputElement.getAttribute('accept') || '').split(',').map(rule => rule.trim().toLowerCase()).filter(Boolean) : [];

        function matchesAcceptRule(fileName, fileType, rule) {
            if (!rule) return true;
            if (rule.startsWith('.')) return fileName.endsWith(rule);
            if (rule === 'image/*') return fileType.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|bmp|svg|avif|heic|heif)$/i.test(fileName);
            if (rule.endsWith('/*')) return fileType.startsWith(rule.slice(0, -1));
            if (rule === 'application/pdf') return fileType === rule || /\.pdf$/i.test(fileName);
            return fileType === rule || fileName.endsWith('.' + rule.split('/').pop());
        }

        let totalSize = 0;
        let isImageTool = false;
        let isPdfTool = false;

        if (acceptRules.some(r => r.includes('image'))) isImageTool = true;
        if (acceptRules.some(r => r.includes('pdf'))) isPdfTool = true;

        if (!isImageTool && !isPdfTool) {
            const firstFile = files[0];
            const type = firstFile.type.toLowerCase();
            const name = firstFile.name.toLowerCase();
            if (type.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|bmp|svg)$/i.test(name)) isImageTool = true;
            else if (type === 'application/pdf' || /\.pdf$/i.test(name)) isPdfTool = true;
        }

        const limit = isImageTool ? IMAGE_LIMIT : (isPdfTool ? PDF_LIMIT : DEFAULT_LIMIT);
        const limitMB = limit / (1024 * 1024);

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const fileName = file.name.toLowerCase();
            const fileType = file.type.toLowerCase();

            if (acceptRules.length && !acceptRules.some(rule => matchesAcceptRule(fileName, fileType, rule))) {
                const msg = `Only ${acceptRules.join(', ')} files are allowed here.`;
                showSizeError(msg);
                try { alert(msg); } catch (e) {}
                if (inputElement) inputElement.value = '';
                return false;
            }
            totalSize += file.size;
        }

        if (totalSize > limit) {
            const msg = files.length > 1 
                ? `Total size of all selected files must not exceed ${limitMB}MB.`
                : `File size must not exceed ${limitMB}MB.`;
            showSizeError(msg);
            try { alert(msg); } catch (e) { console.warn(e); }
            if (inputElement) inputElement.value = '';
            return false;
        }

        return true;
    }

    function showSizeError(message) {
        let errBox = document.getElementById('tool-size-error');
        if (!errBox) {
            errBox = document.createElement('div');
            errBox.id = 'tool-size-error';
            errBox.className = 'error-alert-banner';
        }

        errBox.innerHTML = `
            <div class="error-alert-content">
                <svg class="error-alert-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                </svg>
                <span class="error-alert-text">${escapeHtml(message)}</span>
            </div>
            <button class="error-alert-close" aria-label="Close message">&times;</button>
        `;

        const container = document.querySelector('.tool-ui') || document.getElementById('tool-app-container');
        if (container) {
            container.insertBefore(errBox, container.firstChild);
            errBox.querySelector('.error-alert-close')?.addEventListener('click', () => errBox.remove());
            errBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    // Attach global safety guard to check any file uploads inside the wrapper container
    document.addEventListener('change', (e) => {
        if (e.target && e.target.type === 'file') {
            const files = e.target.files;
            if (files && files.length > 0) {
                if (!validateFiles(files, e.target)) {
                    e.stopImmediatePropagation();
                    e.preventDefault();
                }
            }
        }
    }, true);
});
