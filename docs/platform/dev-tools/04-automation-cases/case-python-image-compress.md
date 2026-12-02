# 案例分享－用 Python 壓縮圖片

::: info 來源說明
本文由 HackMD 公開筆記彙整收錄（原文 ID：`lRpQ1lzLRmKI7-Rq1vHruA`）。
:::

```python
from PIL import Image
import os
from io import BytesIO

def compress_image(input_path, output_path, max_size=1*1024*1024):
    # Open the original image
    img = Image.open(input_path)
    # Initialize variables
    quality = 95
    img_format = 'JPEG'
    # Convert to RGB if image has alpha channel (PNG etc.)
    if img.mode in ("RGBA", "P"):
        img = img.convert("RGB")
    # Iteratively reduce quality and dimensions until size constraint is met
    while True:
        buffer = BytesIO()
        # Save to buffer
        img.save(buffer, format=img_format, quality=quality, optimize=True)
        size = buffer.tell()
        # Check size
        if size <= max_size or quality <= 20:
            # Write to output_path
            with open(output_path, 'wb') as f:
                f.write(buffer.getvalue())
            break
        # Reduce quality
        quality -= 5
        if quality < 20:
            # If quality is low, reduce dimensions
            width, height = img.size
            img = img.resize((int(width * 0.9), int(height * 0.9)), Image.ANTIALIAS)
            quality = 95

# Paths
#輸入圖片檔的路徑
input_path = '/mnt/data/A_digital_painting_in_a_fantasy_style_illustrates_.png'
#輸出圖片檔的路徑
output_path = '/mnt/data/compressed_image.jpg'

# Compress
compress_image(input_path, output_path)

# Show file size info
compressed_size = os.path.getsize(output_path)
print(f"Compressed image saved to {output_path}, size: {compressed_size/1024:.2f} KB")

```
