document.addEventListener('DOMContentLoaded', () => {
    console.log('script-A9.js loaded successfully. Final parameters confirmed: Dual-size, High-Quality, Text Centered.'); 

    // --- 基礎尺寸常量 (5cm x 4cm) ---
    const BASE_HEIGHT = 178; // 4cm 高度
    const BASE_WIDTH = 222;  // 5cm 寬度
    
    // 【垂直置中修正】向下偏移量 (約 0.5 cm = 22.25 像素)
    const VERTICAL_OFFSET_PIXELS = 22; 
    
    // 輸出檔案後綴
    const FILE_SUFFIX_WORD = '_A9-word.png';
    const FILE_SUFFIX_NO_WORD = '_A9.png';

    // DOM 元素獲取 (確保 index.html 中有這些 ID)
    const fileUpload = document.getElementById('file-upload');
    const outputArea = document.getElementById('output-area');
    const statusMessage = document.getElementById('status-message');
    const textInput = document.getElementById('text-input');
    const fontSizeInput = document.getElementById('font-size-input');
    const processWithTextButton = document.getElementById('process-with-text-button');
    const processWithoutTextButton = document.getElementById('process-without-text-button');
    
    // --- 核心計算參數 ---
    const BORDER_WIDTH = 2; 
    const TEXT_PADDING = 10; 

    let selectedFiles = []; 
    let currentImageFile = null; 

    // 初始化 DOM 樣式 (略)
    if (outputArea) {
        outputArea.style.minHeight = '0px'; 
        outputArea.style.clear = 'both';
    }
    if (statusMessage) {
        statusMessage.style.position = 'static';
    }

    // --- 事件監聽器 (檔案選擇/預覽) ---
    if (fileUpload) {
        fileUpload.addEventListener('change', (event) => {
            if (event.target.files.length > 0) {
                currentImageFile = event.target.files[0];
                selectedFiles = Array.from(event.target.files); 
                statusMessage.textContent = `已選擇 ${selectedFiles.length} 張圖片，請點擊上方的製作按鈕。`;
                statusMessage.style.display = 'block';
                if (currentImageFile) {
                    // 預覽時使用帶文字模式 (10x4cm)
                    previewImageWithText(true); 
                }
            } else {
                selectedFiles = [];
                currentImageFile = null;
                statusMessage.textContent = '請先選擇圖片。';
            }
        });
    }

    // 即時預覽：文字內容或大小改變時
    function setupLivePreview() {
        if (textInput) {
            textInput.addEventListener('input', () => previewImageWithText(true));
        }
        if (fontSizeInput) {
            fontSizeInput.addEventListener('input', () => previewImageWithText(true));
        }
    }
    setupLivePreview();

    // 處理按鈕
    if (processWithTextButton) {
        processWithTextButton.onclick = () => {
            if (selectedFiles.length > 0) {
                if (!textInput.value.trim()) {
                    textInput.value = '請輸入文字'; 
                }
                handleProcessing(selectedFiles, true); 
            } else {
                statusMessage.textContent = '請先選擇圖片。';
            }
        };
    }

    if (processWithoutTextButton) {
        processWithoutTextButton.onclick = () => {
            if (selectedFiles.length > 0) {
                handleProcessing(selectedFiles, false); 
            } else {
                statusMessage.textContent = '請先選擇圖片。';
            }
        };
    }

    function previewImageWithText(includeText) {
        if (!currentImageFile) return;
        const reader = new FileReader();
        reader.onerror = function(e) { console.error('FileReader Error:', e); };
        reader.onload = function(e) {
            const img = new Image();
            img.onerror = function() { console.error('Preview Image failed to load!'); };
            img.onload = function() {
                const finalCanvas = createCombinedCanvas(img, includeText); 
                outputArea.innerHTML = '';
                const suffix = includeText ? FILE_SUFFIX_WORD : FILE_SUFFIX_NO_WORD;
                displayOutput(finalCanvas, currentImageFile.name, suffix, true); 
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(currentImageFile);
    }
    
    function handleProcessing(filesToProcess, includeText) {
        outputArea.innerHTML = ''; 
        statusMessage.textContent = '正在處理圖片...';
        
        let processedCount = 0;
        const totalFiles = filesToProcess.length;
        
        filesToProcess.forEach(file => {
             if (file.type.startsWith('image/')) {
                processFileForDownload(file, includeText, () => {
                    processedCount++;
                    if (processedCount === totalFiles) {
                         setTimeout(() => { statusMessage.style.display = 'none'; }, 500);
                    }
                });
            } else {
                 processedCount++;
                 if (processedCount === totalFiles) { setTimeout(() => { statusMessage.style.display = 'none'; }, 500); }
            }
        });
    }

    function processFileForDownload(file, includeText, callback) {
        const reader = new FileReader();
        reader.onerror = function() { console.error(`Error reading file: ${file.name}`); callback(); }; 
        reader.onload = function(e) {
            const img = new Image();
            img.onerror = function() { console.error(`Download Image failed to load: ${file.name}`); callback(); }; 
            img.onload = function() {
                const finalCanvas = createCombinedCanvas(img, includeText);
                const finalFileNameSuffix = includeText ? FILE_SUFFIX_WORD : FILE_SUFFIX_NO_WORD;
                displayOutput(finalCanvas, file.name, finalFileNameSuffix, false); 
                callback();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    // --- 核心繪圖函數：合併畫布 ---
    function createCombinedCanvas(img, includeText) {
        let finalCanvas;
        
        // 根據是否包含文字，設定卡片總尺寸
        const CARD_WIDTH = includeText ? (BASE_WIDTH * 2) : BASE_WIDTH; // 444 (10cm) 或 222 (5cm)
        const CARD_HEIGHT = BASE_HEIGHT; // 178 (4cm)
        
        // 圖片區域始終是 5cm x 4cm (222x178)
        const IMAGE_AREA_WIDTH = BASE_WIDTH; // 222
        const AREA_HEIGHT = BASE_HEIGHT; // 178

        if (includeText) {
            // 帶文字模式 (橫向 10cm x 4cm)
            finalCanvas = document.createElement('canvas');
            finalCanvas.width = CARD_WIDTH; 
            finalCanvas.height = CARD_HEIGHT; 
            const ctx = finalCanvas.getContext('2d');
            
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
            
            // 1. 繪製圖片 (包含縮放)
            const imageCanvas = drawImageScaled(img, IMAGE_AREA_WIDTH, AREA_HEIGHT, BORDER_WIDTH); 
            ctx.drawImage(imageCanvas, 0, 0); // 圖片從 (0, 0) 開始繪製
            
            // 2. 繪製文字區域
            const textRectX = IMAGE_AREA_WIDTH; // 從 222 開始
            const textRectY = 0;
            const textRectWidth = BASE_WIDTH; // 222
            const textRectHeight = AREA_HEIGHT; // 178
            
            const MAX_TEXT_WIDTH = textRectWidth - 2 * TEXT_PADDING;

            // 繪製白色背景
            ctx.fillStyle = 'white';
            ctx.fillRect(textRectX, textRectY, textRectWidth, textRectHeight);

            // 繪製文字區塊的邊框
            ctx.strokeStyle = 'black';
            ctx.lineWidth = BORDER_WIDTH;
            ctx.strokeRect(textRectX, textRectY, textRectWidth, textRectHeight);

            // 3. 繪製文字 (黑字白底)
            const text = textInput.value.trim() || '';
            if (text) {
                const fontSize = Math.max(10, parseInt(fontSizeInput.value, 10) || 30); 
                ctx.fillStyle = 'black'; 
                ctx.font = `${fontSize}px Arial`;
                
                // 恢復預設 (或 'alphabetic') 以配合手動計算
                ctx.textBaseline = 'alphabetic'; 
                ctx.textAlign = 'start'; 

                const lineHeight = fontSize * 1.2; 
                const linesToDraw = getWrappedLines(ctx, text, MAX_TEXT_WIDTH);
                const totalTextHeight = linesToDraw.length * lineHeight;
                
                // 垂直置中：計算文字塊的起始 Y 座標
                const textCenterY = textRectY + textRectHeight / 2;
                
                // 垂直修正：將文字塊中心向下移動半個文字塊高度 (垂直置中)，
                // 然後向上移動半個字體大小 (修正基線)，
                // 【關鍵修正】最後加上固定的向下偏移量 (22px，約 0.5cm)
                const startY = (textCenterY - (totalTextHeight / 2) + (fontSize / 2)) + VERTICAL_OFFSET_PIXELS; 

                // 水平置中的基準點 X 座標
                const textBlockCenterX = textRectX + textRectWidth / 2; 
                
                drawWrappedLines(ctx, linesToDraw, textBlockCenterX, startY, lineHeight);
            }

        } else {
            // 純圖片模式 (橫向 5cm x 4cm)
            finalCanvas = drawImageScaled(img, CARD_WIDTH, CARD_HEIGHT, BORDER_WIDTH);
        }
        return finalCanvas;
    }

    // --- 圖片縮放函數：包含縮放 (Contain Scaling) (保持不變) ---
    function drawImageScaled(img, targetWidth, targetHeight, borderWidth) {
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high'; 
        
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, targetWidth, targetHeight);

        const scale = Math.min(targetWidth / img.width, targetHeight / img.height);
        
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;

        const x = (targetWidth - scaledWidth) / 2;
        const y = (targetHeight - scaledHeight) / 2;

        ctx.drawImage(img, 
                      0, 0, img.width, img.height, 
                      x, y, scaledWidth, scaledHeight
                     );
        
        ctx.strokeStyle = 'black';
        ctx.lineWidth = borderWidth;
        ctx.strokeRect(0, 0, targetWidth, targetHeight); 

        return canvas;
    }

    // --- 文字處理輔助函數 (保持不變) ---
    function getWrappedLines(ctx, text, maxWidth) {
        const paragraphs = text.split('\n'); 
        let linesToDraw = []; 
        paragraphs.forEach(paragraph => {
            const words = paragraph.split(' ');
            let line = '';
            for (let n = 0; n < words.length; n++) {
                const testLine = line + words[n] + ' ';
                const testWidth = ctx.measureText(testLine).width;
                if (testWidth > maxWidth && n > 0) {
                    linesToDraw.push(line.trim());
                    line = words[n] + ' ';
                } else {
                    line = testLine;
                }
            }
            if (line.trim()) {
                linesToDraw.push(line.trim()); 
            }
        });
        return linesToDraw;
    }
    
    // 繪製換行文字 (置中)
    function drawWrappedLines(ctx, linesToDraw, textBlockCenterX, startY, lineHeight) {
        let currentY = startY; 
        linesToDraw.forEach(lineContent => {
            const lineWidth = ctx.measureText(lineContent).width;
            // 重新手動計算 X 座標實現水平置中
            const centeredX = textBlockCenterX - lineWidth / 2; 
            ctx.fillText(lineContent, centeredX, currentY);
            currentY += lineHeight; 
        });
    }


    // --- 輸出和下載函數 (保持不變) ---
    function displayOutput(canvas, originalFileName, suffix, isPreview) {
        if (!outputArea) {
             return;
        }

        if (isPreview) {
            const previewItem = document.createElement('div');
            previewItem.className = 'output-item';
            const p = document.createElement('p');
            p.textContent = `預覽: ${originalFileName}`;
            previewItem.appendChild(p);
            const previewMaxHeight = 200; 
            const previewWidth = previewMaxHeight * (canvas.width / canvas.height);
            canvas.style.width = `${previewWidth}px`; 
            canvas.style.height = `${previewMaxHeight}px`;
            outputArea.innerHTML = ''; 
            previewItem.appendChild(canvas);
            outputArea.appendChild(previewItem);
        } else {
            const outputItem = document.createElement('div');
            outputItem.className = 'output-item';
            const p = document.createElement('p');
            p.textContent = originalFileName;
            outputItem.appendChild(p);
            const previewMaxHeight = 200; 
            const previewWidth = previewMaxHeight * (canvas.width / canvas.height);
            canvas.style.width = `${previewWidth}px`; 
            canvas.style.height = `${previewMaxHeight}px`;
            outputItem.appendChild(canvas);
            
            const dataURL = canvas.toDataURL('image/png'); 
            
            const a = document.createElement('a');
            a.href = dataURL;
            a.download = originalFileName.replace(/(\.[\w\d]+)$/, suffix); 
            a.textContent = `點擊下載`; 
            a.className = 'download-link';
            outputItem.appendChild(a); 
            outputArea.appendChild(outputItem);
        }
    }
});請點擊下方的處理按鈕請點擊下方的處理按鈕