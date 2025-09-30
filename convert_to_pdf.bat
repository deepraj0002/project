@echo off
echo ========================================
echo SkillSphere Java Frontend Documentation
echo Converting Markdown to PDF...
echo ========================================

REM Check if pandoc is installed
pandoc --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Error: Pandoc is not installed!
    echo Please install Pandoc from: https://pandoc.org/installing.html
    echo.
    echo Alternative: Use the Python script convert_to_pdf.py
    pause
    exit /b 1
)

REM Check if markdown file exists
if not exist "Java_Frontend_Documentation.md" (
    echo ❌ Error: Java_Frontend_Documentation.md not found!
    pause
    exit /b 1
)

REM Convert markdown to PDF using pandoc
echo 📄 Converting Markdown to PDF...
pandoc "Java_Frontend_Documentation.md" ^
    -o "SkillSphere_Java_Frontend_Documentation.pdf" ^
    --pdf-engine=wkhtmltopdf ^
    --css=style.css ^
    --toc ^
    --number-sections ^
    --metadata title="SkillSphere Java Frontend Documentation" ^
    --metadata author="SkillSphere Team" ^
    --metadata date="$(Get-Date -Format 'yyyy-MM-dd')"

if %errorlevel% equ 0 (
    echo ✅ Successfully converted to PDF!
    echo 📁 PDF Location: %CD%\SkillSphere_Java_Frontend_Documentation.pdf
    echo.
    echo 🎉 Documentation PDF created successfully!
) else (
    echo ❌ Error converting to PDF!
    echo.
    echo Alternative methods:
    echo 1. Use Python script: python convert_to_pdf.py
    echo 2. Use online converter: https://www.markdowntopdf.com/
    echo 3. Use VS Code extension: Markdown PDF
)

pause
