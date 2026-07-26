#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
CORS代理服务器 - 解决浏览器直接调用AI API的跨域问题
使用方法: python proxy_server.py [端口号，默认8081]

启动后，在网页API配置中使用:
- API地址: http://localhost:8081/proxy  (不要填真实API地址)
- 模型名称: 填写你想用的模型 (如 gpt-4o, qwen-vl-max)
- API密钥: 填写你的真实API密钥

代理服务器会自动根据请求转发到对应的AI服务商。
也可以通过URL参数指定目标地址: http://localhost:8081/proxy?target=https://api.openai.com/v1/chat/completions
"""

import json
import sys
import urllib.request
import urllib.error
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

# 默认端口
DEFAULT_PORT = 8081


class CORSProxyHandler(BaseHTTPRequestHandler):
    """处理CORS代理请求"""

    def do_OPTIONS(self):
        """处理预检请求"""
        self.send_response(200)
        self.send_cors_headers()
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Max-Age', '86400')
        self.end_headers()

    def do_POST(self):
        """处理POST请求（代理转发）"""
        if self.path.startswith('/proxy'):
            self.handle_proxy()
        else:
            self.send_response(404)
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(b'{"error": "Not found. Use /proxy endpoint"}')

    def do_GET(self):
        """处理GET请求（健康检查）"""
        if self.path == '/' or self.path == '/health':
            self.send_response(200)
            self.send_cors_headers()
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({
                "status": "running",
                "message": "CORS代理服务器运行中",
                "usage": "发送POST请求到 /proxy 端点，请求体格式与OpenAI API兼容"
            }).encode('utf-8'))
        else:
            self.send_response(404)
            self.send_cors_headers()
            self.end_headers()

    def handle_proxy(self):
        """处理代理转发逻辑"""
        try:
            # 读取请求体
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length) if content_length > 0 else b'{}'

            # 解析请求体获取模型名称，推断目标API
            try:
                request_data = json.loads(body.decode('utf-8'))
                model = request_data.get('model', '').lower()
            except:
                model = ''

            # 从URL参数或根据模型推断目标地址
            parsed_url = urlparse(self.path)
            params = parse_qs(parsed_url.query)
            target_url = params.get('target', [None])[0]

            if not target_url:
                # 根据模型名称自动推断API地址
                model_lower = model.lower()
                if model_lower.startswith('ep-') or 'doubao' in model_lower:
                    # 火山引擎方舟（豆包）- ep-开头的是Endpoint ID
                    target_url = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions'
                elif 'glm' in model_lower or 'glm-4v' in model_lower or 'glm-4.6v' in model_lower:
                    # 智谱AI（支持 glm-4v-flash / glm-4v-plus / glm-4.6v 等）
                    target_url = 'https://open.bigmodel.cn/api/paas/v4/chat/completions'
                elif 'deepseek' in model_lower or model_lower.startswith('ds-'):
                    target_url = 'https://api.deepseek.com/chat/completions'
                elif 'qwen' in model_lower or 'qwen-vl' in model_lower:
                    target_url = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions'
                elif 'gpt' in model_lower or 'gpt-4' in model_lower or 'gpt-4o' in model_lower:
                    target_url = 'https://api.openai.com/v1/chat/completions'
                else:
                    # 默认使用智谱AI（免费模型）
                    target_url = 'https://open.bigmodel.cn/api/paas/v4/chat/completions'

            # 构建转发请求
            headers = {'Content-Type': 'application/json'}
            auth_header = self.headers.get('Authorization')
            if auth_header:
                headers['Authorization'] = auth_header

            # 发送请求到目标API
            req = urllib.request.Request(
                target_url,
                data=body,
                headers=headers,
                method='POST'
            )

            try:
                with urllib.request.urlopen(req, timeout=120) as response:
                    response_body = response.read()
                    response_status = response.status
                    response_headers = dict(response.getheaders())

                    # 返回响应给客户端
                    self.send_response(response_status)
                    self.send_cors_headers()
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    self.wfile.write(response_body)

            except urllib.error.HTTPError as e:
                # 目标API返回错误
                error_body = e.read()
                self.send_response(e.code)
                self.send_cors_headers()
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(error_body)

            except urllib.error.URLError as e:
                # 网络错误
                error_msg = json.dumps({
                    "error": {
                        "message": f"无法连接到目标API: {str(e.reason)}",
                        "target_url": target_url
                    }
                }).encode('utf-8')
                self.send_response(502)
                self.send_cors_headers()
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(error_msg)

        except Exception as e:
            # 其他错误
            error_msg = json.dumps({
                "error": {"message": f"代理服务器错误: {str(e)}"}
            }).encode('utf-8')
            self.send_response(500)
            self.send_cors_headers()
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(error_msg)

    def send_cors_headers(self):
        """发送CORS头"""
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Credentials', 'false')

    def log_message(self, format, *args):
        """自定义日志格式"""
        print(f"[代理] {self.address_string()} - {format % args}")


def main():
    port = DEFAULT_PORT
    if len(sys.argv) > 1:
        try:
            port = int(sys.argv[1])
        except ValueError:
            print(f"无效端口号，使用默认端口 {DEFAULT_PORT}")

    server = HTTPServer(('localhost', port), CORSProxyHandler)
    print("=" * 60)
    print("  服装消费者画像分析系统 - CORS代理服务器")
    print("=" * 60)
    print(f"  代理服务器启动成功!")
    print(f"  监听地址: http://localhost:{port}")
    print()
    print("  使用方法:")
    print(f"  1. 在网页API配置中填写:")
    print(f"     API地址: http://localhost:{port}/proxy")
    print(f"     模型名称: glm-4v-flash (推荐，免费) / qwen-vl-max / gpt-4o 等")
    print(f"     API密钥: 你的API密钥")
    print()
    print("  2. 支持自动识别的模型:")
    print("     - glm-4v-flash / glm-4v-plus / glm-4.6v → 智谱AI (glm-4v-flash完全免费，推荐)")
    print("     - ep-xxxxx / doubao-* → 火山引擎豆包 (需开通视觉模型并创建Endpoint)")
    print("     - qwen-vl-* → 通义千问 (支持图片，新用户有免费额度)")
    print("     - gpt-4o / gpt-4 → OpenAI (支持图片，需海外网络)")
    print("     - deepseek-* → DeepSeek (仅文本，不支持图片分析!)")
    print()
    print("  注意:")
    print("  - deepseek 等纯文本模型不支持图片分析!")
    print("  - 推荐使用 glm-4v-flash (智谱AI)，完全免费，无需付费")
    print("  - 获取免费API Key: https://bigmodel.cn/")
    print()
    print("  按 Ctrl+C 停止服务器")
    print("=" * 60)
    print()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n代理服务器已停止")
        server.server_close()


if __name__ == '__main__':
    main()
