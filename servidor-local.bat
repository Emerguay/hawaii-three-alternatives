@echo off
REM Abre el visor en local para revisar el diseno.
REM Hace falta porque los modulos ES estan bloqueados sobre file://
REM y un doble clic en index.html da pagina en blanco.
cd /d "%~dp0"
python servidor-local.py 8123
pause
