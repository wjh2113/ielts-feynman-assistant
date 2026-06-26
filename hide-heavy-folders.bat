@echo off
cd /d "D:\VSworkspace\englishstudy\ielts-feynman"

if exist "node_modules" (
    attrib +h "node_modules"
    echo Hidden node_modules
)

if exist ".next" (
    attrib +h ".next"
    echo Hidden .next
)

if exist "dist" (
    attrib +h "dist"
    echo Hidden dist
)

echo Done. Please reopen File Explorer.
pause
