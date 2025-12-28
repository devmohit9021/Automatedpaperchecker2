import pytesseract
from PIL import Image
import io
import os
from dotenv import load_dotenv

load_dotenv()

# Set tesseract cmd if needed
tesseract_cmd = os.getenv("TESSERACT_CMD")
if tesseract_cmd:
    pytesseract.pytesseract.tesseract_cmd = tesseract_cmd

class OCRService:
    @staticmethod
    def extract_text_from_image(image_bytes: bytes) -> str:
        try:
            image = Image.open(io.BytesIO(image_bytes))
            text = pytesseract.image_to_string(image)
            return text
        except Exception as e:
            print(f"Error in OCR: {e}")
            with open("debug.log", "a") as f:
                f.write(f"Error in OCR: {e}\n")
            return ""

    # TODO: Add PDF support (requires pdf2image and poppler)
