#!/bin/bash
cd "$(dirname "$0")"

echo "========================================"
echo "  服装消费者画像分析系统 - 启动脚本"
echo "========================================"
echo ""

echo "[1/3] 检查Python环境..."
if ! command -v python3 &> /dev/null && ! command -v python &> /dev/null; then
    echo "错误：未检测到Python，请先安装Python 3.x"
    echo "下载地址：https://www.python.org/downloads/"
    echo ""
    read -p "按回车键退出..."
    exit 1
fi

PYTHON_CMD="python3"
if ! command -v python3 &> /dev/null; then
    PYTHON_CMD="python"
fi

echo "Python环境检测成功"
echo ""

echo "[2/3] 启动本地服务器..."
echo ""
echo "========================================"
echo "  服务已启动！请在浏览器中访问："
echo "  http://localhost:8080/fashion-portrait-demo.html"
echo "========================================"
echo ""
echo "按 Ctrl+C 可停止服务"
echo ""

$PYTHON_CMD -m http.server 8080
