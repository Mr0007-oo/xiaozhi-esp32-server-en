# Customize the Voice Box Theme

## Project Overview

This directory contains static files bundled from the [xiaozhi-assets-generator](https://github.com/xinnan-tech/xiaozhi-assets-generator) project for customizing and generating voice box themes online. Users can configure wake words, fonts, emojis, chat backgrounds, and other elements, then export them as an `assets.bin` file.

## Directory Structure

```
generator/
├── assets/              # Build-generated assets
│   ├── ft_render-ByO_jG18.js
│   ├── index-CYcyz9xb.js
│   └── index-NXxBVrod.css
├── static/              # Static assets directory
│   ├── charsets/        # Character set files
│   │   ├── deepseek.txt
│   │   ├── gb2312.txt
│   │   ├── latin1.txt
│   │   └── qwen18409.txt
│   ├── fonts/           # Font assets
│   │   ├── font_noto_qwen_14_1.bin
│   │   ├── font_noto_qwen_16_4.bin
│   │   ├── font_noto_qwen_20_4.bin
│   │   ├── font_noto_qwen_30_4.bin
│   │   ├── font_puhui_deepseek_14_1.bin
│   │   ├── font_puhui_deepseek_16_4.bin
│   │   ├── font_puhui_deepseek_20_4.bin
│   │   ├── font_puhui_deepseek_30_4.bin
│   │   ├── noto_qwen.ttf
│   │   └── puhui_deepseek.ttf
│   ├── multinet_model/  # Custom wake-word models
│   │   ├── fst/
│   │   ├── mn6_cn/
│   │   ├── mn6_en/
│   │   ├── mn7_cn/
│   │   └── mn7_en/
│   ├── twemoji32/       # 32x32 emoji images
│   ├── twemoji64/       # 64x64 emoji images
│   ├── wakenet_model/   # Preset wake-word models
│   └── README.md        # Static asset documentation
├── index.html           # Main page
└── README.md            # Project documentation
```

## Main Features

### 1. Chip and Display Configuration
- Supports several chip models: ESP32-S3, ESP32-C3, ESP32-P4, and ESP32-C6.
- Flexible display resolution settings.
- Supports the RGB565 color format.

### 2. Wake-Word Configuration
- **Preset wake words**: Based on WakeNet models supported by different chips.
- **Custom wake words**: Supports Chinese and English command words, with configurable thresholds and timeouts.

### 3. Font Configuration
- Includes preset fonts such as Alibaba PuHuiTi and Noto Qwen.
- Supports uploading custom TTF/WOFF font files.
- Font size and color depth (bpp) are configurable.

### 4. Emoji Sets
- Provides 21 preset basic emojis in two sizes (32x32 and 64x64).
- Supports uploading custom emojis.

### 5. Chat Background
- Supports light and dark modes.
- Supports solid-color or image backgrounds.
- Automatically adapts to the display resolution.

## How to Use

1. Serve the `index.html` file.
2. Select a chip model and configure the display.
3. Configure theme elements in the relevant tabs.
4. Click the generate button to review the asset list.
5. Confirm to generate and download the `assets.bin` file.

## Technical Notes

- Built static assets are in the `assets/` directory.
- Original models and resources are in the `static/` directory.
- Works offline and requires no additional dependencies.

## Notes

- This tool is designed for offline use; all resources are included in the directory.
- The generated `assets.bin` file must be used with voice box hardware.
- Make sure custom resources meet the file-format and size limits to ensure compatibility.