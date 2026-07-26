/**
 * 服装门店消费者画像分析系统 - 应用交互逻辑
 * 包含：真实图片上传、AI API调用、8维度分析、批量统计、人工复核、历史记录
 */

// ========== 标准词库数据（精简版：仅保留可通过图片视觉判断的维度） ==========
const keywordLibrary = {
  "年龄段": {
    type: "single",
    category: "basic",
    options: ["20岁以下", "20-30岁", "30-40岁", "40-50岁", "50岁以上"]
  },
  "穿着品类": {
    type: "multiple",
    category: "basic",
    options: [
      // 上装类
      "T恤", "衬衫", "POLO衫", "小上衣", "吊带/背心", 
      "针织衫", "毛衣", "针织开衫", "卫衣",
      // 外套类
      "西装外套", "牛仔外套", "皮衣", "风衣", "大衣", "羽绒服", "棉服", "马甲",
      // 裙装类
      "连衣裙", "半身裙", "长裙", "短裙",
      // 裤装类
      "牛仔裤", "休闲裤", "西裤", "运动裤", "短裤",
      // 其他
      "套装", "配饰"
    ]
  },
  "主色彩": {
    type: "single",
    category: "basic",
    options: ["黑色", "白色", "灰色", "棕色", "驼色", "米色", "红色", "粉色", "蓝色", "绿色", "黄色", "紫色", "橙色", "花色"]
  },
  "色彩搭配": {
    type: "single",
    category: "basic",
    options: ["同色系", "邻近色", "对比色", "无彩色", "中性色+亮色", "撞色"]
  },
  "穿衣风格": {
    type: "single",
    category: "basic",
    options: ["通勤职业", "法式优雅", "日系简约", "韩系甜美", "欧美街头", "运动休闲", "文艺复古", "中式传统", "暗黑先锋", "极简主义", "度假风", "混搭风"]
  },
  "体型特征": {
    type: "single",
    category: "basic",
    options: ["纤细型", "标准型", "微胖型", "丰满型", "高挑型", "娇小型", "运动型", "孕妇"]
  },
  "视觉亮点": {
    type: "single",
    category: "basic",
    options: ["简约大气", "色彩吸睛", "层次丰富", "细节精致", "个性鲜明", "基础百搭"]
  },
  "穿搭完整度": {
    type: "single",
    category: "basic",
    options: ["完整成套搭配(含鞋包配饰)", "上下装基础搭配(无配饰)", "连衣裙/连体装单穿", "仅上衣单品", "仅下装单品"]
  }
};

// 连衣裙详细词库
// ========== 全品类详细词库（扩展版：覆盖上装、下装、外套、裙装等） ==========
const detailLibrary = {
  // --- 通用服装属性（适用于全品类） ---
  "版型廓形": {
    options: ["修身型", "合身型", "宽松型", "Oversize", "H型直筒", "A型", "X型收腰", "茧型", "斗篷型"]
  },
  "袖型": {
    options: ["无袖", "吊带", "短袖", "五分袖", "七分袖", "长袖", "泡泡袖", "喇叭袖", "荷叶袖", "飞飞袖", "落肩袖", "插肩袖", "灯笼袖", "蝙蝠袖"]
  },
  "领型": {
    options: ["圆领", "V领", "方领", "一字领", "U型领", "立领", "翻领", "西装领", "娃娃领", "荡领", "高领/半高领", "连帽", "无领"]
  },
  "图案纹样": {
    options: ["纯色", "碎花", "条纹", "波点", "格纹", "千鸟格", "几何图案", "植物印花", "动物纹", "抽象图案", "字母/标语", "卡通图案", "民族风图案", "扎染", "渐变"]
  },
  "材质质感": {
    options: ["棉质", "牛仔", "针织", "毛衣/毛线", "丝绸/缎面", "雪纺", "蕾丝", "亚麻", "皮质", "羽绒", "毛呢", "西装料", "运动面料", "纱质", "灯芯绒", "金丝绒"]
  },
  // --- 上装类 ---
  "上装衣长": {
    options: ["短款(腰以上)", "常规款(腰臀间)", "中长款(臀下)", "长款(大腿)", "过膝长款"]
  },
  "上装设计细节": {
    options: ["褶皱", "荷叶边", "蝴蝶结", "系带", "纽扣", "拉链", "口袋", "开叉", "镂空", "刺绣", "钉珠/亮片", "拼接", "印花图案", "纯色基础"]
  },
  // --- 裤装类 ---
  "裤装长度": {
    options: ["超短裤", "短裤", "五分裤", "七分裤", "九分裤", "长裤", "拖地裤"]
  },
  "裤装版型": {
    options: ["紧身裤/小脚裤", "直筒裤", "阔腿裤", "喇叭裤", "烟管裤", "哈伦裤", "工装裤", "运动裤", "老爹裤", "纸袋裤"]
  },
  "裤腰设计": {
    options: ["高腰", "中腰", "低腰", "松紧腰", "抽绳", "皮带袢"]
  },
  // --- 裙装类（原连衣裙详细词库扩展） ---
  "裙装长度": {
    options: ["迷你裙(大腿中部)", "短裙(膝上)", "及膝裙", "中长裙(小腿)", "长裙(脚踝)", "拖地长裙"]
  },
  "裙装版型": {
    options: ["A字裙", "H型直筒裙", "X型收腰裙", "O型蓬裙", "裹身裙", "衬衫裙", "吊带裙", "旗袍款", "百褶裙", "鱼尾裙", "伞裙"]
  },
  // --- 外套类 ---
  "外套长度": {
    options: ["短款(腰以上)", "常规款(臀位)", "中长款(大腿)", "长款(小腿)", "过膝/超长款"]
  },
  "外套门襟": {
    options: ["单排扣", "双排扣", "拉链款", "暗扣/隐形扣", "系带款", "敞开款", "按扣"]
  },
  // --- 风格场合 ---
  "穿着场合": {
    options: ["日常通勤", "商务正式", "约会", "聚会/派对", "婚礼/宴会", "度假旅行", "运动户外", "居家休闲", "逛街购物"]
  }
};

// 保留原dressDetailLibrary变量名以兼容旧代码
const dressDetailLibrary = detailLibrary;

// ========== 全局状态 ==========
// 已上传的图片列表
let uploadedImages = [];
// 分析结果列表（全局，供charts.js读取）
let analysisResults = [];
// 自增ID
let nextImageId = 1;
// API配置
let apiConfig = {
  url: '',
  key: '',
  model: ''
};
// 分页状态
let pagination = {
  currentPage: 1,
  pageSize: 20
};
// 当前显示的结果列表（用于门店过滤）
let currentDisplayResults = [];
// 门店管理
const STORE_KEY = 'fashion_portrait_stores';
let stores = [];
let currentStoreId = null;
// 门店配色方案（用于图表区分）
const storeColors = ['#c4956a', '#7b9e87', '#d4726a', '#6b8eb5', '#9b7bb5', '#d4c36a', '#e8a0b4', '#8a8580'];

// 获取分析结果（供charts.js调用）
function getAnalysisResults() {
  return analysisResults;
}

// 获取当前显示的分析结果（按门店过滤）
function getFilteredResults() {
  if (currentStoreId) {
    return analysisResults.filter(r => r.storeId === currentStoreId);
  }
  return analysisResults;
}

// ========== Tab 切换逻辑 ==========
function initTabs() {
  const tabNav = document.querySelectorAll('.tab-nav-item');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabNav.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      // 更新导航状态
      tabNav.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // 切换面板（带淡入动画）
      tabPanels.forEach(panel => {
        if (panel.id === target) {
          panel.style.display = 'block';
          requestAnimationFrame(() => {
            panel.classList.add('active');
          });
        } else {
          panel.classList.remove('active');
          setTimeout(() => {
            if (!panel.classList.contains('active')) {
              panel.style.display = 'none';
            }
          }, 300);
        }
      });

      // 切换到统计Tab时初始化图表
      if (target === 'tab-stats') {
        setTimeout(() => {
          updateStatsView();
          if (typeof initCharts === 'function') {
            initCharts();
          }
        }, 100);
      }

      // 切换到复核Tab时刷新列表
      if (target === 'tab-review') {
        updateReviewView();
      }

      // 切换到对比Tab时更新门店列表
      if (target === 'tab-compare') {
        updateCompareTab();
      }
    });
  });
}

// ========== 标准词库展示 ==========
function initKeywordLibrary() {
  const basicContainer = document.getElementById('basic-dimensions');
  const dressContainer = document.getElementById('dress-dimensions');

  // 渲染所有维度（已移除无法视觉判断的门店场景维度）
  Object.entries(keywordLibrary).forEach(([name, data]) => {
    basicContainer.appendChild(createDimensionCard(name, data));
  });

  // 渲染连衣裙详细词库
  Object.entries(dressDetailLibrary).forEach(([name, data]) => {
    dressContainer.appendChild(createDimensionCard(name, { type: 'single', options: data.options }));
  });
}

function createDimensionCard(name, data) {
  const card = document.createElement('div');
  card.className = 'dimension-card';

  const header = document.createElement('div');
  header.className = 'dimension-card-header';
  header.innerHTML = `
    <span class="dimension-name">${name}</span>
    <span class="dimension-type">${data.type === 'single' ? '单选' : '多选'}</span>
    <span class="dimension-arrow">&#9662;</span>
  `;

  const body = document.createElement('div');
  body.className = 'dimension-card-body';
  body.style.display = 'none';

  const tags = document.createElement('div');
  tags.className = 'dimension-tags';
  data.options.forEach(opt => {
    const tag = document.createElement('span');
    tag.className = 'dimension-tag';
    tag.textContent = opt;
    tags.appendChild(tag);
  });
  body.appendChild(tags);

  header.addEventListener('click', () => {
    const isOpen = body.style.display !== 'none';
    body.style.display = isOpen ? 'none' : 'block';
    header.querySelector('.dimension-arrow').style.transform = isOpen ? 'rotate(0deg)' : 'rotate(180deg)';
    card.classList.toggle('expanded', !isOpen);
  });

  card.appendChild(header);
  card.appendChild(body);
  return card;
}

// ========== API 配置 ==========
// 默认API配置（智谱GLM-4V-Flash - 完全免费）
const DEFAULT_API_CONFIG = {
  _version: '20250723_zhipu_free',
  url: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
  key: '',
  model: 'glm-4v-flash'
};

function initApiConfig() {
  // 从localStorage加载配置
  const saved = localStorage.getItem('fashion_api_config');
  let shouldUseDefault = false;

  if (saved) {
    try {
      apiConfig = JSON.parse(saved);
      // 版本检查，如果是旧版本配置则使用新默认
      if (!apiConfig._version || apiConfig._version !== DEFAULT_API_CONFIG._version) {
        shouldUseDefault = true;
      }
    } catch (e) {
      shouldUseDefault = true;
    }
  } else {
    shouldUseDefault = true;
  }

  if (shouldUseDefault) {
    apiConfig = { ...DEFAULT_API_CONFIG };
    localStorage.setItem('fashion_api_config', JSON.stringify(apiConfig));
  }

  // 填充表单
  document.getElementById('api-url').value = apiConfig.url || '';
  document.getElementById('api-key').value = apiConfig.key || '';
  document.getElementById('api-model').value = apiConfig.model || '';

  // 更新配置状态指示器
  updateConfigStatus();
}

function updateConfigStatus() {
  const statusEl = document.getElementById('api-config-status');
  if (!statusEl) return;
  if (apiConfig.url && apiConfig.model) {
    statusEl.textContent = '已配置';
    statusEl.className = 'api-config-status configured';
  } else {
    statusEl.textContent = '未配置';
    statusEl.className = 'api-config-status not-configured';
  }
}

function toggleApiConfig() {
  const body = document.getElementById('api-config-body');
  const arrow = document.getElementById('api-config-arrow');
  const isVisible = body.style.display !== 'none';
  body.style.display = isVisible ? 'none' : 'block';
  arrow.classList.toggle('expanded', !isVisible);
}

function saveApiConfig() {
  const url = document.getElementById('api-url').value.trim();
  const key = document.getElementById('api-key').value.trim();
  const model = document.getElementById('api-model').value.trim();

  if (!url) {
    showToast('请填写 API 地址');
    return;
  }
  if (!model) {
    showToast('请填写模型名称');
    return;
  }

  apiConfig.url = url;
  apiConfig.key = key;
  apiConfig.model = model;
  localStorage.setItem('fashion_api_config', JSON.stringify(apiConfig));

  // 更新配置状态指示器
  updateConfigStatus();

  // 更新保存按钮状态
  const btn = document.querySelector('.config-save-btn');
  const origText = btn.textContent;
  btn.textContent = '已保存';
  btn.style.background = 'var(--accent2)';
  setTimeout(() => {
    btn.textContent = origText;
    btn.style.background = '';
  }, 1500);

  showToast('API 配置已保存成功');
}

// ========== 图片上传逻辑 ==========
function initImageUpload() {
  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('file-input');

  // 点击上传
  uploadArea.addEventListener('click', () => {
    fileInput.click();
  });

  // 文件选择
  fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
    fileInput.value = ''; // 重置，允许重复选择同一文件
  });

  // 拖拽上传
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
  });
  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
  });
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    handleFiles(e.dataTransfer.files);
  });
}

function handleFiles(fileList) {
  if (!fileList || fileList.length === 0) return;

  // 检查是否已选择门店
  if (!currentStoreId) {
    showToast('请先选择或新建门店后再上传图片', 'error');
    return;
  }

  // 放宽文件类型检查：支持所有image/* MIME类型，以及常见图片扩展名
  const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
  let addedCount = 0;
  let skipCount = 0;
  const totalFiles = fileList.length;

  Array.from(fileList).forEach(file => {
    // 检查MIME类型或扩展名
    const isImageByMime = file.type && file.type.startsWith('image/');
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    const isImageByExt = validExtensions.includes(ext);

    if (!isImageByMime && !isImageByExt) {
      showToast(`不支持的文件格式: ${file.name}（仅支持图片文件）`);
      skipCount++;
      return;
    }

    // 验证文件大小（20MB）
    if (file.size > 20 * 1024 * 1024) {
      showToast(`文件过大: ${file.name}（最大20MB）`);
      skipCount++;
      return;
    }

    // 读取文件为DataURL
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = {
        id: nextImageId++,
        name: file.name,
        size: file.size,
        type: file.type || 'image/jpeg',
        dataUrl: e.target.result,
        file: file,
        status: 'pending', // pending | analyzing | success | review | failed
        dimensions: null,
        analysisTime: null,
        errorMessage: null,
        colors: null,
        reviewId: null
      };

      // 提取主色调（不阻塞上传）
      extractColorsFromImage(imageData.dataUrl).then(colors => {
        imageData.colors = colors;
        renderImageGrid();
      }).catch(() => {});

      uploadedImages.push(imageData);
      addedCount++;
      renderImageGrid();
      updateStatsView();

      // 最后一个文件处理完成时显示提示
      if (addedCount + skipCount === totalFiles) {
        if (addedCount > 0 && skipCount === 0) {
          showToast(`成功添加 ${addedCount} 张图片`);
        } else if (addedCount > 0 && skipCount > 0) {
          showToast(`成功添加 ${addedCount} 张图片，跳过 ${skipCount} 张（格式不支持或过大）`);
        } else if (addedCount === 0 && skipCount > 0) {
          showToast(`添加失败：${skipCount} 个文件不是有效图片`);
        }
      }
    };
    reader.onerror = () => {
      showToast(`读取文件失败: ${file.name}`);
      skipCount++;
      if (addedCount + skipCount === totalFiles) {
        if (addedCount === 0) {
          showToast(`已添加 0 张图片，${skipCount} 张文件读取失败`);
        }
      }
    };
    reader.readAsDataURL(file);
  });
}

// ========== 图片网格渲染 ==========
function renderImageGrid() {
  const section = document.getElementById('uploaded-images-section');
  const grid = document.getElementById('image-grid');
  const countEl = document.getElementById('image-count');

  if (uploadedImages.length === 0) {
    section.style.display = 'none';
    return;
  }

  section.style.display = 'block';
  countEl.textContent = uploadedImages.length;

  grid.innerHTML = '';

  uploadedImages.forEach(img => {
    const card = document.createElement('div');
    card.className = 'image-thumb-card';
    card.id = `thumb-card-${img.id}`;

    // 状态标签
    let statusHtml = '';
    switch (img.status) {
      case 'pending':
        statusHtml = '<span class="status-tag status-pending">待分析</span>';
        break;
      case 'analyzing':
        statusHtml = '<span class="status-tag status-analyzing">分析中</span>';
        break;
      case 'success':
        statusHtml = '<span class="status-tag status-success">已完成</span>';
        break;
      case 'review':
        statusHtml = '<span class="status-tag status-review">需复核</span>';
        break;
      case 'failed':
        statusHtml = '<span class="status-tag status-failed">失败</span>';
        break;
    }

    // 操作按钮
    let actionsHtml = '';
    if (img.status === 'pending') {
      actionsHtml = `
        <button class="thumb-btn btn-analyze" onclick="analyzeSingleImage(${img.id})">分析</button>
        <button class="thumb-btn btn-remove" onclick="removeImage(${img.id})">删除</button>
      `;
    } else if (img.status === 'success' || img.status === 'review') {
      actionsHtml = `
        <button class="thumb-btn" onclick="showAnalysisResult(${img.id})">查看</button>
        <button class="thumb-btn btn-remove" onclick="removeImage(${img.id})">删除</button>
      `;
    } else if (img.status === 'failed') {
      actionsHtml = `
        <button class="thumb-btn btn-analyze" onclick="analyzeSingleImage(${img.id})">重试</button>
        <button class="thumb-btn btn-remove" onclick="removeImage(${img.id})">删除</button>
      `;
    } else if (img.status === 'analyzing') {
      actionsHtml = `
        <button class="thumb-btn" disabled>分析中...</button>
      `;
    }

    card.innerHTML = `
      <div class="thumb-img-wrapper" onclick="openImagePreview('${img.dataUrl.replace(/'/g, "\\'")}')">
        <img src="${img.dataUrl}" alt="${img.name}" class="clickable-image">
        ${img.status === 'analyzing' ? `
          <div class="analyzing-overlay">
            <div class="analyzing-spinner"></div>
            <div class="analyzing-text">分析中...</div>
          </div>
        ` : ''}
      </div>
      <div class="thumb-info">
        <div class="thumb-name" title="${img.name}">${img.name}</div>
        <div class="thumb-status">
          ${statusHtml}
          <div class="thumb-actions">${actionsHtml}</div>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });
}

// ========== 图片预览大图 ==========
// ========== Canvas 色彩提取 ==========
function extractColorsFromImage(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      // 缩小尺寸以加快处理速度
      const maxSize = 100;
      const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;

      // 简单色彩统计
      const colorBuckets = {};
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        const a = pixels[i + 3];
        if (a < 128) continue; // 跳过透明像素

        // 量化到32级
        const qr = Math.round(r / 32) * 32;
        const qg = Math.round(g / 32) * 32;
        const qb = Math.round(b / 32) * 32;
        const key = `${qr},${qg},${qb}`;
        colorBuckets[key] = (colorBuckets[key] || 0) + 1;
      }

      // 取前5个主色
      const sorted = Object.entries(colorBuckets)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([key, count]) => {
          const [r, g, b] = key.split(',').map(Number);
          return { r, g, b, count, hex: `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}` };
        });

      resolve(sorted);
    };
    img.onerror = () => resolve([]);
    img.src = dataUrl;
  });
}

// ========== 图片压缩（用于API发送） ==========
function compressImageForAPI(dataUrl, maxSide = 1024, quality = 0.8, maxSizeKB = 800) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // 计算缩放比例
      let width = img.width;
      let height = img.height;
      if (width > maxSide || height > maxSide) {
        const scale = maxSide / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      // 递归压缩直到满足大小要求
      let currentQuality = quality;
      let compressedDataUrl;
      let attempts = 0;
      
      do {
        compressedDataUrl = canvas.toDataURL('image/jpeg', currentQuality);
        // 估算base64大小（base64比原文件大约33%）
        const sizeKB = Math.round((compressedDataUrl.length * 3) / 4 / 1024);
        if (sizeKB <= maxSizeKB || currentQuality <= 0.3) break;
        currentQuality -= 0.1;
        attempts++;
      } while (attempts < 8);

      resolve(compressedDataUrl);
    };
    img.onerror = () => resolve(dataUrl); // 压缩失败则返回原图
    img.src = dataUrl;
  });
}

// ========== API服务商预设 ==========
// 支持视觉/图片分析的模型列表
const VISION_MODELS = ['gpt-4o', 'gpt-4-vision', 'gpt-4-turbo', 'qwen-vl', 'qwen-vl-max', 'qwen-vl-plus', 'glm-4v', 'glm-4v-flash', 'glm-4v-plus', 'glm-4.6v', 'claude-3', 'gemini-pro-vision', 'doubao-vision', 'doubao-seed-vision', 'doubao-1.5-vision', 'ep-'];

function isVisionModel(modelName) {
  if (!modelName) return false;
  const lower = modelName.toLowerCase();
  // ep-开头的是火山引擎Endpoint ID，默认认为是视觉模型（用户创建时会选对）
  if (lower.startsWith('ep-')) return true;
  return VISION_MODELS.some(m => lower.includes(m)) || lower.includes('vision') || lower.includes('vl');
}

const apiPresets = {
  zhipu_free: {
    url: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    model: 'glm-4v-flash',
    key: '',
    note: '⭐ 智谱GLM-4V-Flash（完全免费，推荐首选）'
  },
  zhipu: {
    url: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    model: 'glm-4v-plus',
    key: '',
    note: '智谱GLM-4V-Plus（高性能版）'
  },
  proxy: {
    url: 'http://localhost:8081/proxy',
    model: 'glm-4v-flash',
    key: '',
    note: '使用本地CORS代理服务器，需先运行 python proxy_server.py（解决跨域问题）'
  },
  qwen: {
    url: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    model: 'qwen-vl-max',
    key: '',
    note: '通义千问VL（阿里云，新用户有免费额度）'
  },
  doubao: {
    url: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
    model: 'doubao-1.5-vision-pro',
    key: '',
    note: '火山引擎豆包（需创建Endpoint ID）'
  },
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o',
    key: '',
    note: 'OpenAI GPT-4o（需海外网络）'
  },
  deepseek: {
    url: 'https://api.deepseek.com/chat/completions',
    model: 'deepseek-chat',
    key: '',
    note: '⚠️ 注意：DeepSeek仅支持文本，不支持图片分析！'
  },
  custom: {
    url: '',
    model: '',
    key: ''
  }
};

function applyPreset(presetName) {
  const preset = apiPresets[presetName];
  if (!preset) return;

  document.getElementById('api-url').value = preset.url;
  document.getElementById('api-model').value = preset.model;
  // 只有当密钥为空时才填入预设key
  if (!document.getElementById('api-key').value) {
    document.getElementById('api-key').value = preset.key || '';
  }

  // 更新预设按钮状态
  document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
  if (event && event.target) {
    event.target.classList.add('active');
  }

  let label = '自定义';
  switch(presetName) {
    case 'zhipu_free': label = '⭐ 智谱GLM-4V-Flash（免费推荐）'; break;
    case 'zhipu': label = '智谱GLM-4V-Plus'; break;
    case 'proxy': label = '本地CORS代理'; break;
    case 'qwen': label = '通义千问VL'; break;
    case 'doubao': label = '火山引擎豆包'; break;
    case 'openai': label = 'OpenAI GPT-4o'; break;
    case 'deepseek': label = 'DeepSeek'; break;
  }
  showToast(`已选择 ${label} 预设`);

  // 免费模型提示
  if (presetName === 'zhipu_free') {
    setTimeout(() => {
      showToast('💡 请先访问 https://bigmodel.cn/ 注册并获取免费API Key');
    }, 1500);
  }

  // DeepSeek提示
  if (presetName === 'deepseek') {
    setTimeout(() => {
      showToast('⚠️ 注意：DeepSeek仅支持文本，不支持图片分析！');
    }, 1500);
  }

  // 如果是代理模式，提示启动代理服务器
  if (presetName === 'proxy') {
    setTimeout(() => {
      showToast('提示：请先运行 python proxy_server.py 启动代理服务器');
    }, 1500);
  }
}

// ========== AI API 调用 ==========
async function callAIAnalysis(imageData) {
  if (!apiConfig.url || !apiConfig.model) {
    throw new Error('请先配置API地址和模型名称');
  }

  // 压缩图片
  const compressedDataUrl = await compressImageForAPI(imageData.dataUrl);

  // 根据模型确定参数限制
  const modelLower = apiConfig.model.toLowerCase();
  const isZhipu = modelLower.includes('glm') || modelLower.includes('zhipu');
  const isZhipuFlash = modelLower.includes('glm-4v-flash') || modelLower.includes('glm-4.6v-flash');
  
  // max_tokens设置：智谱Flash最大1024，其他模型可用更高
  const maxTokens = isZhipuFlash ? 1024 : (isZhipu ? 1024 : 2000);

  // 精简的分析指令（8个核心视觉可判断维度，确保在1024 tokens内完成输出）
  const analysisPrompt = `分析穿搭图片，从8个可视觉判断的维度分析消费者画像，严格返回JSON。注意：穿着品类支持多选，用顿号、分隔多个品类。
维度选项：
1.年龄段(单选):20岁以下/20-30岁/30-40岁/40-50岁/50岁以上
2.穿着品类(多选，多个用顿号分隔):T恤/衬衫/POLO衫/小上衣/吊带/背心/针织衫/毛衣/针织开衫/卫衣/西装外套/牛仔外套/皮衣/风衣/大衣/羽绒服/棉服/马甲/连衣裙/半身裙/长裙/短裙/牛仔裤/休闲裤/西裤/运动裤/短裤/套装/配饰
3.主色彩(单选):黑色/白色/灰色/棕色/驼色/米色/红色/粉色/蓝色/绿色/黄色/紫色/橙色/花色
4.色彩搭配(单选):同色系/邻近色/对比色/无彩色/中性色+亮色/撞色
5.穿衣风格(单选):通勤职业/法式优雅/日系简约/韩系甜美/欧美街头/运动休闲/文艺复古/中式传统/暗黑先锋/极简主义/度假风/混搭风
6.体型特征(单选):纤细型/标准型/微胖型/丰满型/高挑型/娇小型/运动型/孕妇
7.视觉亮点(单选，描述最突出的视觉特征):简约大气/色彩吸睛/层次丰富/细节精致/个性鲜明/基础百搭
8.穿搭完整度(单选，互斥选项):完整成套搭配(含鞋包配饰)/上下装基础搭配(无配饰)/连衣裙/连体装单穿/仅上衣单品/仅下装单品

返回JSON格式(不要markdown，不要其他文字，value必须从选项中选择)：
{"dimensions":{"年龄段":{"value":"选项值","evidence":"视觉依据","confidence":0.0},"穿着品类":{"value":"选项值，多选用顿号分隔","evidence":"视觉依据","confidence":0.0},"主色彩":{"value":"选项值","evidence":"视觉依据","confidence":0.0},"色彩搭配":{"value":"选项值","evidence":"视觉依据","confidence":0.0},"穿衣风格":{"value":"选项值","evidence":"视觉依据","confidence":0.0},"体型特征":{"value":"选项值","evidence":"视觉依据","confidence":0.0},"视觉亮点":{"value":"选项值","evidence":"视觉依据","confidence":0.0},"穿搭完整度":{"value":"选项值","evidence":"视觉依据","confidence":0.0}}}`;

  // 构建请求体
  let requestBody;
  let messages;

  if (isZhipu) {
    // 智谱模型：将指令合并到user消息中（避免system角色兼容性问题）
    messages = [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: analysisPrompt
          },
          {
            type: 'image_url',
            image_url: {
              url: compressedDataUrl
            }
          }
        ]
      }
    ];
  } else {
    // 其他模型：使用标准OpenAI格式（含system角色）
    messages = [
      {
        role: 'system',
        content: '你是专业服装消费者画像分析师。'
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: analysisPrompt
          },
          {
            type: 'image_url',
            image_url: {
              url: compressedDataUrl
            }
          }
        ]
      }
    ];
  }

  requestBody = {
    model: apiConfig.model,
    messages: messages,
    max_tokens: maxTokens,
    temperature: 0.3  // 低温度保证输出稳定
  };

  const headers = {
    'Content-Type': 'application/json'
  };
  if (apiConfig.key) {
    headers['Authorization'] = `Bearer ${apiConfig.key}`;
  }

  let response;
  try {
    response = await fetch(apiConfig.url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(requestBody)
    });
  } catch (networkError) {
    // 网络错误（通常是CORS问题）
    if (networkError.message.includes('Failed to fetch') || networkError.message.includes('NetworkError')) {
      throw new Error('网络请求失败，可能是CORS跨域限制。解决方案：1)运行 python proxy_server.py 启动本地代理；2)选择"本地代理"预设；3)填入API密钥后重试。');
    }
    throw new Error(`网络错误: ${networkError.message}`);
  }

  if (!response.ok) {
    let errorDetail = '';
    try {
      const errorJson = await response.json();
      errorDetail = errorJson.error?.message || errorJson.message || JSON.stringify(errorJson);
    } catch {
      errorDetail = await response.text().catch(() => '未知错误');
    }

    if (response.status === 401) {
      throw new Error(`API认证失败 (401): 请检查API密钥是否正确。详情: ${errorDetail}`);
    } else if (response.status === 403) {
      throw new Error(`API访问被拒绝 (403): 请检查账户权限或IP白名单。详情: ${errorDetail}`);
    } else if (response.status === 429) {
      throw new Error(`API请求频率超限 (429): 请稍后重试。详情: ${errorDetail}`);
    } else if (response.status === 400) {
      throw new Error(`API请求参数错误 (400): ${errorDetail}`);
    }
    throw new Error(`API请求失败 (HTTP ${response.status}): ${errorDetail}`);
  }

  let data;
  try {
    data = await response.json();
  } catch (parseError) {
    throw new Error('API返回数据解析失败');
  }

  // 提取回复内容
  let content = '';
  if (data.choices && data.choices[0] && data.choices[0].message) {
    content = data.choices[0].message.content;
  } else if (data.output && data.output.text) {
    // 兼容通义千问原生格式
    content = data.output.text;
  } else if (data.output && data.output.choices && data.output.choices[0]) {
    content = data.output.choices[0].message?.content || '';
  } else if (data.result && data.result.response) {
    content = data.result.response;
  } else {
    throw new Error(`无法解析API返回数据，返回格式: ${JSON.stringify(Object.keys(data))}`);
  }

  if (!content) {
    throw new Error('API返回内容为空');
  }

  // 尝试从返回内容中提取JSON
  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch (e) {
    // 尝试从markdown代码块中提取
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[1].trim());
      } catch (e2) {
        // 继续尝试其他方式
      }
    }
    if (!parsed) {
      // 尝试找到第一个 { 和最后一个 }
      const startIdx = content.indexOf('{');
      const endIdx = content.lastIndexOf('}');
      if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
        try {
          parsed = JSON.parse(content.substring(startIdx, endIdx + 1));
        } catch (e3) {
          throw new Error(`无法从API返回中提取JSON数据。返回内容前100字: ${content.substring(0, 100)}`);
        }
      } else {
        throw new Error(`API未返回JSON格式数据。返回内容前100字: ${content.substring(0, 100)}`);
      }
    }
  }

  return parsed.dimensions || parsed;
}

// ========== 测试API连接 ==========
async function testApiConnection() {
  const btn = document.querySelector('.config-test-btn');
  const origText = btn.textContent;
  btn.textContent = '测试中...';
  btn.disabled = true;

  try {
    // 先保存当前配置
    apiConfig.url = document.getElementById('api-url').value.trim();
    apiConfig.key = document.getElementById('api-key').value.trim();
    apiConfig.model = document.getElementById('api-model').value.trim();

    if (!apiConfig.url || !apiConfig.model) {
      throw new Error('请先填写API地址和模型名称');
    }

    // 发送一个简单的测试请求（不带图片）
    const testBody = {
      model: apiConfig.model,
      messages: [
        { role: 'user', content: '请回复"连接成功"三个字。' }
      ],
      max_tokens: 50
    };

    const headers = { 'Content-Type': 'application/json' };
    if (apiConfig.key) {
      headers['Authorization'] = `Bearer ${apiConfig.key}`;
    }

    const response = await fetch(apiConfig.url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(testBody)
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`连接失败 (HTTP ${response.status}): ${errorText.substring(0, 200)}`);
    }

    showToast('API连接成功！');
    btn.textContent = '连接成功';
    btn.style.borderColor = 'var(--success)';
    btn.style.color = 'var(--success)';
    setTimeout(() => {
      btn.textContent = origText;
      btn.disabled = false;
      btn.style.borderColor = '';
      btn.style.color = '';
    }, 2000);

  } catch (error) {
    showToast(`连接测试失败: ${error.message}`);
    btn.textContent = '连接失败';
    btn.style.borderColor = 'var(--error)';
    btn.style.color = 'var(--error)';
    setTimeout(() => {
      btn.textContent = origText;
      btn.disabled = false;
      btn.style.borderColor = '';
      btn.style.color = '';
    }, 2000);
  }
}

// ========== 单张图片分析 ==========
async function analyzeSingleImage(imageId) {
  const img = uploadedImages.find(i => i.id === imageId);
  if (!img || img.status === 'analyzing') return;

  // 检查API配置
  if (!apiConfig.url || !apiConfig.model) {
    showToast('请先在上方"API 配置"中填写 API 地址和模型名称');
    // 自动展开API配置面板
    const body = document.getElementById('api-config-body');
    const arrow = document.getElementById('api-config-arrow');
    if (body.style.display === 'none') {
      body.style.display = 'block';
      arrow.classList.add('expanded');
    }
    // 滚动到配置区域
    document.querySelector('.api-config-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  // 检查模型是否支持图片分析
  if (!isVisionModel(apiConfig.model)) {
    const modelName = apiConfig.model;
    const proceed = confirm(`⚠️ 警告：当前模型 "${modelName}" 可能不支持图片/视觉输入。\n\n` +
      `DeepSeek V4系列(deepseek-v4-pro/deepseek-chat)等纯文本模型无法分析图片。\n\n` +
      `支持图片分析的模型：\n` +
      `• 通义千问: qwen-vl-max / qwen-vl-plus\n` +
      `• 智谱AI: glm-4v / glm-4v-plus\n` +
      `• OpenAI: gpt-4o / gpt-4-vision\n\n` +
      `是否仍要继续尝试？（可能会失败）`);
    if (!proceed) return;
  }

  // 更新状态为分析中
  img.status = 'analyzing';
  renderImageGrid();

  try {
    // 调用AI API
    const dimensions = await callAIAnalysis(img);

    // 验证返回数据
    if (!dimensions || typeof dimensions !== 'object') {
      throw new Error('分析结果格式异常');
    }

    // 检查是否有低置信度维度
    let hasLowConfidence = false;
    Object.values(dimensions).forEach(dim => {
      if (dim.confidence !== undefined && dim.confidence < 0.6) {
        hasLowConfidence = true;
      }
    });

    img.status = hasLowConfidence ? 'review' : 'success';
    img.dimensions = dimensions;
    img.analysisTime = new Date().toLocaleString('zh-CN');

    // 添加到分析结果列表
    const existingIdx = analysisResults.findIndex(r => r.id === img.id);
    const resultObj = {
      id: img.id,
      name: img.name,
      status: img.status,
      dimensions: dimensions,
      analysisTime: img.analysisTime,
      dataUrl: img.dataUrl,
      storeId: currentStoreId || 'store_default'
    };
    if (existingIdx !== -1) {
      analysisResults[existingIdx] = resultObj;
    } else {
      analysisResults.push(resultObj);
    }

    showToast(`分析完成: ${img.name}`);
  } catch (error) {
    console.error('分析失败:', error);
    img.status = 'failed';
    img.errorMessage = error.message;

    // 添加失败记录
    const existingIdx = analysisResults.findIndex(r => r.id === img.id);
    const resultObj = {
      id: img.id,
      name: img.name,
      status: 'failed',
      dimensions: null,
      analysisTime: new Date().toLocaleString('zh-CN'),
      dataUrl: img.dataUrl,
      errorMessage: error.message,
      storeId: currentStoreId || 'store_default'
    };
    if (existingIdx !== -1) {
      analysisResults[existingIdx] = resultObj;
    } else {
      analysisResults.push(resultObj);
    }

    showToast(`分析失败: ${error.message}`);
  }

  renderImageGrid();
  updateStoreHint();
  updateCompareTab();
}

// ========== 批量分析 ==========
async function analyzeAllImages() {
  const pendingImages = uploadedImages.filter(i => i.status === 'pending' || i.status === 'failed');
  if (pendingImages.length === 0) {
    showToast('没有待分析的图片');
    return;
  }

  // 检查API配置
  if (!apiConfig.url || !apiConfig.model) {
    showToast('请先在上方"API 配置"中填写 API 地址和模型名称');
    const body = document.getElementById('api-config-body');
    const arrow = document.getElementById('api-config-arrow');
    if (body.style.display === 'none') {
      body.style.display = 'block';
      arrow.classList.add('expanded');
    }
    document.querySelector('.api-config-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  for (const img of pendingImages) {
    await analyzeSingleImage(img.id);
    // 稍微延迟，避免API限流
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  showToast(`批量分析完成，共处理 ${pendingImages.length} 张图片`);
}

// ========== 清空全部图片 ==========
function clearAllImages() {
  if (uploadedImages.length === 0) return;
  uploadedImages = [];
  analysisResults = [];
  renderImageGrid();

  // 隐藏分析结果
  const resultContainer = document.getElementById('analysis-result');
  resultContainer.style.display = 'none';
  resultContainer.innerHTML = '';

  showToast('已清空全部图片');
}

// ========== 删除单张图片 ==========
function removeImage(imageId) {
  uploadedImages = uploadedImages.filter(i => i.id !== imageId);
  analysisResults = analysisResults.filter(r => r.id !== imageId);
  renderImageGrid();

  // 如果当前显示的是该图片的分析结果，隐藏
  const resultContainer = document.getElementById('analysis-result');
  if (resultContainer.dataset.imageId == imageId) {
    resultContainer.style.display = 'none';
    resultContainer.innerHTML = '';
  }
}

// ========== 显示分析结果 ==========
function showAnalysisResult(imageId) {
  const img = uploadedImages.find(i => i.id === imageId);
  if (!img || !img.dimensions) {
    showToast('该图片暂无分析结果');
    return;
  }

  const resultContainer = document.getElementById('analysis-result');
  resultContainer.style.display = 'block';
  resultContainer.dataset.imageId = imageId;

  // 状态标签
  const statusMap = {
    success: { text: '分析成功', class: 'status-success' },
    review: { text: '需人工复核', class: 'status-review' },
    failed: { text: '分析失败', class: 'status-failed' }
  };
  const status = statusMap[img.status] || statusMap.success;

  // 构建结果HTML
  let html = `
    <div class="analysis-result-header">
      <div class="analysis-result-title">
        <h3>${img.name}</h3>
        <span class="status-tag ${status.class}">${status.text}</span>
      </div>
      <div class="analysis-result-meta">
        <span>分析时间：${img.analysisTime}</span>
      </div>
    </div>
    <div class="analysis-result-table">
      <table>
        <thead>
          <tr>
            <th>分析维度</th>
            <th>分析结果</th>
            <th>视觉依据</th>
          </tr>
        </thead>
        <tbody>
  `;

  Object.entries(img.dimensions).forEach(([dim, data]) => {
    const confidenceStr = data.confidence !== undefined ? ` (置信度: ${(data.confidence * 100).toFixed(0)}%)` : '';
    html += `
      <tr>
        <td class="dim-name">${dim}</td>
        <td class="dim-value">${data.value}${confidenceStr}</td>
        <td class="dim-evidence">${data.evidence || '-'}</td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>
  `;

  resultContainer.innerHTML = html;

  // 滚动到结果区域
  resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ========== 批量分析报告（Tab 4） ==========
function updateStatsView() {
  const emptyState = document.getElementById('stats-empty');
  const statsContent = document.getElementById('stats-content');

  // 根据当前选中门店过滤数据
  const storeResults = currentStoreId 
    ? analysisResults.filter(r => r.storeId === currentStoreId)
    : analysisResults;
  // 有效结果（成功+需复核）
  const successResults = storeResults.filter(r => r.status === 'success' || r.status === 'review');

  if (storeResults.length === 0) {
    emptyState.style.display = 'block';
    statsContent.style.display = 'none';
    return;
  }

  emptyState.style.display = 'none';
  statsContent.style.display = 'block';

  // 统计概览
  const total = storeResults.length;
  const successCount = storeResults.filter(r => r.status === 'success').length;
  const reviewCount = storeResults.filter(r => r.status === 'review').length;
  const failedCount = storeResults.filter(r => r.status === 'failed').length;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-success').textContent = successCount;
  document.getElementById('stat-review').textContent = reviewCount;
  document.getElementById('stat-failed').textContent = failedCount;

  // 成功率进度条
  const validCount = successCount + reviewCount;
  const successRate = total > 0 ? ((validCount / total) * 100).toFixed(1) : 0;
  const progressBar = document.getElementById('success-progress');
  progressBar.style.width = successRate + '%';
  document.getElementById('success-rate-text').textContent = successRate + '%';

  // 在统计概览卡片上显示当前门店名称
  const currentStore = stores.find(s => s.id === currentStoreId);
  const overviewCards = document.querySelectorAll('.stat-card');
  if (overviewCards.length > 0 && currentStore) {
    // 给总样本卡片添加门店标识
    if (!document.getElementById('current-store-label')) {
      const totalCard = overviewCards[0];
      const label = document.createElement('div');
      label.id = 'current-store-label';
      label.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-top:0.25rem;';
      totalCard.querySelector('.stat-value').parentNode.appendChild(label);
    }
    const label = document.getElementById('current-store-label');
    if (label) {
      label.textContent = `门店：${currentStore.name}`;
    }
  }

  // 渲染全部记录列表（支持分页）
  currentDisplayResults = storeResults;
  renderAllRecordsWithPagination();

  // 渲染需复核列表（只显示当前门店的）
  const reviewItems = storeResults.filter(r => r.status === 'review' || r.status === 'failed');
  const reviewSection = document.getElementById('review-table-section');
  const reviewList = document.getElementById('review-list');
  reviewList.innerHTML = '';

  if (reviewItems.length > 0) {
    reviewSection.style.display = 'block';
    reviewItems.forEach(item => {
      const statusClass = item.status === 'review' ? 'status-review' : 'status-failed';
      const statusText = item.status === 'review' ? '需复核' : '失败';
      const age = getDimVal(item, '年龄段');
      const category = getDimVal(item, '穿着品类');
      const color = getDimVal(item, '主色彩');
      const style = getDimVal(item, '穿衣风格');

      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${item.id}</td>
        <td>${item.name}</td>
        <td><span class="status-tag ${statusClass}">${statusText}</span></td>
        <td>${age}</td>
        <td>${category}</td>
        <td>${color}</td>
        <td>${style}</td>
        <td>${item.analysisTime}</td>
      `;
      reviewList.appendChild(row);
    });
  } else {
    reviewSection.style.display = 'none';
  }
}

// 辅助函数
function getDimVal(result, dimensionName) {
  if (!result || !result.dimensions) return '-';
  const dim = result.dimensions[dimensionName];
  if (!dim) return '-';
  return dim.value || '-';
}

// ========== 导出Markdown报告 ==========
function exportReport() {
  if (analysisResults.length === 0) {
    showToast('暂无分析数据可导出');
    return;
  }

  const now = new Date().toLocaleString('zh-CN');
  const dateStr = new Date().toISOString().slice(0, 10);
  const total = analysisResults.length;
  const successResults = analysisResults.filter(r => r.status === 'success' || r.status === 'review');
  const successCount = analysisResults.filter(r => r.status === 'success').length;
  const reviewCount = analysisResults.filter(r => r.status === 'review').length;
  const failedCount = analysisResults.filter(r => r.status === 'failed').length;
  const successRate = total > 0 ? ((successCount + reviewCount) / total * 100).toFixed(1) : 0;

  // 统计各维度分布（支持多选项拆词计算）
  const dimStats = {};
  successResults.forEach(r => {
    if (!r.dimensions) return;
    Object.entries(r.dimensions).forEach(([dimName, dimData]) => {
      if (!dimStats[dimName]) dimStats[dimName] = {};
      const val = dimData.value || '-';
      if (val !== '不适用' && val !== '-') {
        // 判断是否为多选维度，支持顿号、逗号、斜杠等分隔符
        const isMultiple = keywordLibrary[dimName]?.type === 'multiple';
        if (isMultiple) {
          // 拆分成单个词分别统计
          const items = val.split(/[、,，/]/).map(v => v.trim()).filter(v => v);
          items.forEach(item => {
            dimStats[dimName][item] = (dimStats[dimName][item] || 0) + 1;
          });
        } else {
          dimStats[dimName][val] = (dimStats[dimName][val] || 0) + 1;
        }
      }
    });
  });

  // 渲染全部记录列表（支持分页）
  renderAllRecordsWithPagination();

  // 生成CSS条形图的函数
  function generateBarChart(dimName, counts, totalCount, color) {
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const maxCount = sorted.length > 0 ? sorted[0][1] : 1;
    let barsHtml = '';
    sorted.forEach(([val, count]) => {
      const pct = (count / totalCount * 100).toFixed(1);
      const barWidth = (count / maxCount * 100).toFixed(1);
      barsHtml += `
        <div class="bar-row">
          <div class="bar-label">${val}</div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${barWidth}%;background:${color}"></div>
          </div>
          <div class="bar-value">${count} (${pct}%)</div>
        </div>`;
    });
    return `
      <div class="chart-card">
        <h3 class="chart-title">${dimName}</h3>
        <div class="bar-chart">
          ${barsHtml}
        </div>
      </div>`;
  }

  // 生成饼图（使用CSS conic-gradient）
  function generatePieChart(dimName, counts, totalCount, colors) {
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    let currentAngle = 0;
    const segments = [];
    const legendHtml = [];
    
    sorted.forEach(([val, count], idx) => {
      const pct = count / totalCount;
      const angle = pct * 360;
      const color = colors[idx % colors.length];
      segments.push(`${color} ${currentAngle}deg ${currentAngle + angle}deg`);
      legendHtml.push(`
        <div class="legend-item">
          <span class="legend-color" style="background:${color}"></span>
          <span class="legend-label">${val}</span>
          <span class="legend-value">${(pct * 100).toFixed(1)}%</span>
        </div>`);
      currentAngle += angle;
    });

    const pieGradient = segments.join(', ');

    return `
      <div class="chart-card pie-chart-card">
        <h3 class="chart-title">${dimName}</h3>
        <div class="pie-container">
          <div class="pie" style="background: conic-gradient(${pieGradient})"></div>
        </div>
        <div class="pie-legend">
          ${legendHtml.join('')}
        </div>
      </div>`;
  }

  // 颜色方案
  const chartColors = ['#c4956a', '#7b9e87', '#d4a36a', '#a88bb5', '#6ba5c5', '#d4726a', '#8b7355', '#7ba05b'];

  // 生成所有图表HTML
  let chartsHtml = '';
  const dimNames = Object.keys(dimStats);
  
  // 优先展示的核心维度
  const priorityDims = ['年龄段', '穿着品类', '主色彩', '穿衣风格'];
  const otherDims = dimNames.filter(d => !priorityDims.includes(d));
  
  // 核心维度用饼图
  priorityDims.forEach(dimName => {
    if (dimStats[dimName]) {
      chartsHtml += generatePieChart(dimName, dimStats[dimName], successResults.length, chartColors);
    }
  });
  
  // 其他维度用条形图
  otherDims.forEach(dimName => {
    chartsHtml += generateBarChart(dimName, dimStats[dimName], successResults.length, '#c4956a');
  });

  // 生成图片卡片HTML
  let imagesHtml = '';
  analysisResults.forEach((item, idx) => {
    const statusClass = item.status === 'success' ? 'success' : item.status === 'review' ? 'review' : 'failed';
    const statusText = item.status === 'success' ? '分析成功' : item.status === 'review' ? '待复核' : '分析失败';
    
    let dimsHtml = '';
    if (item.dimensions) {
      const coreDims = ['年龄段', '穿着品类', '主色彩', '穿衣风格'];
      coreDims.forEach(dimName => {
        const dimData = item.dimensions[dimName];
        if (dimData && dimData.value && dimData.value !== '不适用') {
          dimsHtml += `<span class="img-tag">${dimData.value}</span>`;
        }
      });
    }

    imagesHtml += `
      <div class="image-card">
        <div class="image-thumb">
          ${item.dataUrl ? `<img src="${item.dataUrl}" alt="${item.name}">` : '<div class="no-image">无图片</div>'}
          <span class="image-status status-${statusClass}">${statusText}</span>
        </div>
        <div class="image-info">
          <div class="image-name">${item.name}</div>
          <div class="image-tags">
            ${dimsHtml}
          </div>
        </div>
      </div>`;
  });

  // 生成详细记录表格HTML
  let tableRowsHtml = '';
  analysisResults.forEach((item, idx) => {
    const statusClass = item.status === 'success' ? 'success' : item.status === 'review' ? 'review' : 'failed';
    const statusText = item.status === 'success' ? '成功' : item.status === 'review' ? '需复核' : '失败';
    
    let age = '-', category = '-', color = '-', style = '-';
    if (item.dimensions) {
      age = item.dimensions['年龄段']?.value || '-';
      category = item.dimensions['穿着品类']?.value || '-';
      color = item.dimensions['主色彩']?.value || '-';
      style = item.dimensions['穿衣风格']?.value || '-';
    }

    tableRowsHtml += `
      <tr>
        <td>${idx + 1}</td>
        <td class="filename-cell">${item.name}</td>
        <td><span class="table-status status-${statusClass}">${statusText}</span></td>
        <td>${age}</td>
        <td>${category}</td>
        <td>${color}</td>
        <td>${style}</td>
        <td>${item.analysisTime || '-'}</td>
      </tr>`;
  });

  // ========== 生成文字分析报告（按照Word模板） ==========
  
  // 辅助函数：获取Top N项
  function getTopItems(dimName, n = 3) {
    if (!dimStats[dimName]) return [];
    return Object.entries(dimStats[dimName])
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([val, count]) => ({ val, count, pct: (count / successResults.length * 100).toFixed(1) }));
  }

  // 获取各维度Top数据
  const topAges = getTopItems('年龄段', 3);
  const topCategories = getTopItems('穿着品类', 5);
  const topColors = getTopItems('主色彩', 5);
  const topColorSchemes = getTopItems('色彩搭配', 3);
  const topStyles = getTopItems('穿衣风格', 5);
  const topBodyTypes = getTopItems('体型特征', 3);
  const topHighlights = getTopItems('视觉亮点', 3);
  const topCompleteness = getTopItems('穿搭完整度', 3);

  // 模块一：客群基础信息识别
  let module1Html = '';
  module1Html += `<div class="text-section">`;
  module1Html += `<h4 class="module-subtitle">基础人物特征</h4>`;
  module1Html += `<ul class="analysis-list">`;
  
  if (topAges.length > 0) {
    const ageText = topAges.map(a => `${a.val}（${a.pct}%）`).join('、');
    module1Html += `<li><strong>年龄段分布：</strong>门店客群以${ageText}为核心消费群体，整体年龄结构${topAges[0].pct > 50 ? '高度集中' : '分布均衡'}。</li>`;
  }
  
  if (topBodyTypes.length > 0) {
    const bodyText = topBodyTypes.map(b => `${b.val}（${b.pct}%）`).join('、');
    module1Html += `<li><strong>身形特征：</strong>主要体型为${bodyText}，${topBodyTypes[0].val.includes('纤细') || topBodyTypes[0].val.includes('标准') ? '整体身形偏纤细匀称，适合展现服装线条感' : '身形包容度需求较高，建议提供多版型选择'}。</li>`;
  }
  
  module1Html += `<li><strong>气质特质：</strong>从穿搭风格来看，客群整体呈现${topStyles[0]?.val || '优雅简约'}的气质特征，注重穿搭品质感与个人风格表达。</li>`;
  module1Html += `</ul>`;

  module1Html += `<h4 class="module-subtitle">全身穿搭单品清单</h4>`;
  module1Html += `<ul class="analysis-list">`;
  if (topCategories.length > 0) {
    const catText = topCategories.map(c => `${c.val}（${c.pct}%）`).join('、');
    module1Html += `<li><strong>核心品类：</strong>本次观察到的高频穿搭品类包括${catText}。</li>`;
    
    const hasDress = topCategories.some(c => c.val.includes('连衣裙'));
    const hasTop = topCategories.some(c => ['衬衫', '小上衣', 'T恤', '针织衫'].some(t => c.val.includes(t)));
    const hasBottom = topCategories.some(c => ['半裙', '裤装', '牛仔裤'].some(t => c.val.includes(t)));
    const hasOuter = topCategories.some(c => ['外套', '风衣', '大衣', '针织开衫'].some(t => c.val.includes(t)));
    
    if (hasDress) module1Html += `<li><strong>裙装：</strong>连衣裙为重要穿搭单品，建议作为核心品类重点陈列。</li>`;
    if (hasTop) module1Html += `<li><strong>上装：</strong>衬衫、针织衫等基础上装出现频率高，是搭配的基础单品。</li>`;
    if (hasBottom) module1Html += `<li><strong>下装：</strong>半裙/裤装搭配上装的组合方式较为普遍。</li>`;
    if (hasOuter) module1Html += `<li><strong>外套：</strong>外搭单品（外套、针织开衫等）丰富整体搭配层次。</li>`;
    module1Html += `<li><strong>配饰：</strong>建议关注包包、首饰、丝巾等配饰的连带销售机会。</li>`;
  }
  module1Html += `</ul>`;
  module1Html += `</div>`;

  // 模块二：着装专业维度深度解析
  let module2Html = '';
  module2Html += `<div class="text-section">`;
  
  module2Html += `<h4 class="module-subtitle">2.1 廓形与版型分析</h4>`;
  module2Html += `<ul class="analysis-list">`;
  const styleToSilhouette = {
    '通勤职业': 'H型/X型合身廓形为主，强调线条利落',
    '法式优雅': 'X型收腰/A型裙摆，展现女性曲线',
    '日系简约': 'H型宽松廓形，强调舒适自在',
    '韩系甜美': 'A型/O型，柔和甜美线条',
    '运动休闲': 'H型/O型宽松版型，注重舒适度',
    '文艺复古': 'A型/H型中长版型，复古氛围感',
    '极简主义': 'H型直筒廓形，线条简洁',
    '度假风': 'A型宽松飘逸，轻盈感'
  };
  if (topStyles.length > 0) {
    const mainStyle = topStyles[0].val;
    const silhouette = styleToSilhouette[mainStyle] || '多样化廓形并存';
    module2Html += `<li><strong>整体廓形：</strong>${silhouette}，以${mainStyle}风格为主导廓形特征。</li>`;
  }
  module2Html += `<li><strong>肩线设计：</strong>以正肩、微落肩设计为主，兼顾实穿性与造型感。</li>`;
  module2Html += `<li><strong>腰线设计：</strong>${topStyles[0]?.val.includes('法式') || topStyles[0]?.val.includes('通勤') ? '注重高腰/自然收腰设计，优化身材比例' : '腰线设计多样化，自然腰与宽松无收腰并存'}。</li>`;
  module2Html += `<li><strong>版型宽松度：</strong>以合身、微宽松为主，兼顾舒适度与美观度。</li>`;
  module2Html += `</ul>`;

  module2Html += `<h4 class="module-subtitle">2.2 视觉亮点与穿搭层次分析</h4>`;
  module2Html += `<ul class="analysis-list">`;
  if (topHighlights.length > 0) {
    const highlightText = topHighlights.map(h => `${h.val}（${h.pct}%）`).join('、');
    module2Html += `<li><strong>核心视觉亮点：</strong>${highlightText}是客群穿搭最突出的视觉特征，${topHighlights[0].val === '色彩吸睛' ? '色彩运用大胆，容易形成视觉焦点' : topHighlights[0].val === '简约大气' ? '整体造型简洁利落，高级感强' : topHighlights[0].val === '层次丰富' ? '叠穿搭配有层次感，造型立体' : '注重细节设计，穿搭完成度高'}。</li>`;
  }
  const isWarm = topColors.some(c => ['红色', '粉色', '橙色', '黄色', '棕色', '驼色', '米色'].includes(c.val));
  const isCool = topColors.some(c => ['蓝色', '绿色', '紫色'].includes(c.val));
  const isNeutral = topColors.some(c => ['黑色', '白色', '灰色'].includes(c.val));
  if (topCompleteness.length > 0) {
    const compText = topCompleteness.map(c => `${c.val}（${c.pct}%）`).join('、');
    module2Html += `<li><strong>穿搭完整度：</strong>${compText}为主要穿搭形式，${topCompleteness[0].val.includes('完整成套') ? '客群注重整体搭配效果，连带销售机会大，建议成套陈列' : topCompleteness[0].val.includes('上下装基础') ? '有搭配意识但配饰需求未被满足，可推荐鞋包配饰提升客单价' : topCompleteness[0].val.includes('连衣裙') ? '一件式穿搭需求明显，连衣裙/套装类商品接受度高' : '单品购买需求为主，可推荐搭配方案提升连带率'}。</li>`;
  }
  module2Html += `</ul>`;

  module2Html += `<h4 class="module-subtitle">2.3 色彩与图案设计分析</h4>`;
  module2Html += `<ul class="analysis-list">`;
  if (topColors.length > 0) {
    const mainColor = topColors[0].val;
    const colorText = topColors.slice(0, 3).map(c => c.val).join('、');
    module2Html += `<li><strong>色彩体系：</strong>主色调以${mainColor}为核心，辅助色包括${colorText}，${isNeutral && topColors[0].pct > 40 ? '整体偏中性色调，易于搭配' : '色彩搭配层次丰富'}。</li>`;
  }
  if (topColorSchemes.length > 0) {
    module2Html += `<li><strong>色调风格：</strong>主要采用${topColorSchemes.map(s => s.val).join('、')}配色方式，${topColorSchemes[0].val.includes('同色系') || topColorSchemes[0].val.includes('中性') ? '色调和谐统一，高级感强' : '配色大胆有活力'}。</li>`;
  }
  module2Html += `<li><strong>图案类型：</strong>${topColors[0]?.val === '花色' ? '印花/碎花图案较为常见' : '以纯色为主，辅以条纹、格纹等经典图案'}，符合目标客群审美偏好。</li>`;
  module2Html += `<li><strong>视觉记忆点：</strong>建议关注${topStyles[0]?.val || '核心风格'}的标志性设计元素，形成差异化品牌记忆。</li>`;
  module2Html += `</ul>`;
  module2Html += `</div>`;

  // 模块三：整体风格精准定位
  let module3Html = '';
  module3Html += `<div class="text-section">`;
  if (topStyles.length > 0) {
    const mainStyle = topStyles[0].val;
    const styleTags = topStyles.slice(0, 4).map(s => s.val);
    module3Html += `<h4 class="module-subtitle">核心主风格</h4>`;
    module3Html += `<p class="analysis-paragraph">门店客群核心风格定位为<strong>${mainStyle}</strong>，该风格占比达${topStyles[0].pct}%，是门店最具代表性的客群审美取向。</p>`;
    
    module3Html += `<h4 class="module-subtitle">细分风格标签</h4>`;
    module3Html += `<div class="style-tags">`;
    styleTags.forEach(tag => {
      module3Html += `<span class="style-tag">${tag}</span>`;
    });
    // 添加一些补充标签
    const extraTags = ['品质感', '精致穿搭', '注重细节'];
    extraTags.forEach(tag => {
      if (!styleTags.includes(tag)) module3Html += `<span class="style-tag">${tag}</span>`;
    });
    module3Html += `</div>`;
    
    module3Html += `<h4 class="module-subtitle">风格整体描述</h4>`;
    const styleDesc = {
      '通勤职业': '客群追求干练专业的职场形象，注重服装的剪裁合体度与品质感，偏好简洁大气的设计，适合日常办公及商务场合穿着。色彩以中性色、低饱和度为主，面料讲究挺括有型。',
      '法式优雅': '客群崇尚浪漫优雅的法式风情，注重收腰设计与女性化细节，偏好碎花、茶歇裙等元素，展现柔美的女性气质。色彩温柔雅致，面料注重垂坠感与亲肤度。',
      '日系简约': '客群偏好舒适自然的穿搭风格，追求宽松自在的穿着体验，色彩以大地色、莫兰迪色系为主，设计简洁不张扬，强调日常实穿性。',
      '韩系甜美': '客群喜爱温柔甜美的韩系风格，注重层次感与减龄效果，偏好柔和的色彩与可爱的细节设计，适合年轻女性日常穿搭。',
      '运动休闲': '客群注重穿搭的舒适度与便利性，偏好休闲运动风单品，适合日常出行及休闲场合，面料以舒适透气的针织、棉质为主。',
      '文艺复古': '客群具有文艺气质，偏好复古风格设计，注重服装的氛围感与故事感，色彩偏复古色调，版型多为中长款。',
      '极简主义': '客群追求极简高级的穿搭美学，偏好黑白灰等中性色调，设计简洁利落，注重面料质感与版型线条，强调少即是多的审美理念。',
      '度假风': '客群喜爱轻松随性的度假风格，偏好飘逸轻盈的面料与明亮的色彩，适合旅行及休闲场合穿着。'
    };
    module3Html += `<p class="analysis-paragraph">${styleDesc[mainStyle] || '结合版型、色彩、面料的综合分析，该客群具有明确的个人穿搭审美，注重服装品质与穿着体验，追求风格一致性与自我表达。'}</p>`;
  }
  module3Html += `</div>`;

  // 模块四：门店落地搭配与货品方案
  let module4Html = '';
  module4Html += `<div class="text-section">`;
  module4Html += `<h4 class="module-subtitle">4.1 门店组货与陈列策略</h4>`;
  module4Html += `<ul class="analysis-list">`;
  
  if (topCategories.length > 0) {
    module4Html += `<li><strong>风格定位：</strong>以${topStyles[0]?.val || '核心风格'}为形象款方向，${topCategories[0]?.val || '核心品类'}作为流量款引流，基础百搭单品作为利润款支撑销售。</li>`;
    
    const totalCat = topCategories.reduce((sum, c) => sum + parseFloat(c.pct), 0);
    module4Html += `<li><strong>整盘货品占比建议：</strong>`;
    topCategories.slice(0, 4).forEach((c, idx) => {
      const ratio = idx === 0 ? '30-35%' : idx === 1 ? '25-30%' : idx === 2 ? '20-25%' : '15-20%';
      module4Html += `${c.val}占比约${ratio}；`;
    });
    module4Html += `配饰类占比5-10%。</li>`;
  }
  
  module4Html += `<li><strong>陈列建议：</strong>橱窗主推${topStyles[0]?.val || '当季核心风格'}完整搭配，中岛陈列高频品类（${topCategories.slice(0, 2).map(c => c.val).join('、')}），挂杆采用"上装+下装+外套"成套搭配陈列方式，提升连带率。</li>`;
  
  if (topCategories.length > 0) {
    module4Html += `<li><strong>连带销售逻辑：</strong>以${topCategories[0]?.val}为核心单品，搭配基础内搭、下装及配饰，形成"一件多搭"的组合方案；推荐"连衣裙+针织开衫+配饰"、"上衣+半裙+外套"等经典搭配组合。</li>`;
  }
  module4Html += `</ul>`;
  module4Html += `</div>`;

  // 模块五：门店运营落地总结
  let module5Html = '';
  module5Html += `<div class="text-section">`;
  module5Html += `<h4 class="module-subtitle">核心客群总结</h4>`;
  module5Html += `<p class="analysis-paragraph">本次共分析${total}张图片，有效样本${successResults.length}份。门店主力消费人群以<strong>${topAges[0]?.val || '20-40岁'}</strong>女性为主，核心穿搭风格为<strong>${topStyles[0]?.val || '简约优雅'}</strong>，偏好<strong>${topColors[0]?.val || '中性色'}</strong>系服装，视觉特征以<strong>${topHighlights[0]?.val || '简约大气'}</strong>为主。客群整体审美水平较高，注重穿搭的整体性与视觉效果，${topCompleteness[0]?.val?.includes('完整成套') ? '成套搭配需求明显，连带销售机会大' : topCompleteness[0]?.val?.includes('上下装基础') ? '有基础搭配意识，配饰推荐空间大' : topCompleteness[0]?.val?.includes('连衣裙') ? '一件式穿搭偏好明显，连衣裙/套装类商品受欢迎' : '单品消费占比较高，可通过搭配推荐提升连带率'}。</p>`;

  module5Html += `<h4 class="module-subtitle">货品优化建议</h4>`;
  module5Html += `<ul class="analysis-list">`;
  module5Html += `<li><strong>补货方向：</strong>${topCategories.slice(0, 3).map(c => c.val).join('、')}为畅销品类，建议保持充足库存，补充更多颜色/版型选择。</li>`;
  module5Html += `<li><strong>上新调整：</strong>围绕${topStyles[0]?.val || '核心风格'}风格开发新品，强化品牌风格辨识度；适当引入${topStyles[1]?.val || '相邻风格'}元素作为风格补充。</li>`;
  module5Html += `<li><strong>陈列优化：</strong>增加成套搭配展示，提升视觉营销效果；重点突出高频色系（${topColors.slice(0, 3).map(c => c.val).join('、')}）的货品陈列。</li>`;
  module5Html += `<li><strong>人员培训：</strong>加强导购对${topStyles[0]?.val || '核心风格'}搭配逻辑的培训，提升连带销售能力。</li>`;
  if (reviewCount > 0) {
    module5Html += `<li><strong>数据完善：</strong>本次有${reviewCount}张图片需人工复核，建议完成复核后更新分析数据，提升报告准确性。</li>`;
  }
  module5Html += `</ul>`;
  module5Html += `</div>`;

  // 组合文字报告HTML
  let textReportHtml = `
    <h2 class="section-title">文字分析报告</h2>
    <div class="text-report-card">
      <div class="report-title-block">
        <h3 class="report-main-title">标准化门店消费者画像分析报告</h3>
        <p class="report-sub-info">样本量：${successResults.length}份有效图片 | 生成时间：${now}</p>
      </div>

      <div class="module-block">
        <h3 class="module-title">模块一：客群基础信息识别（门店观察基础）</h3>
        ${module1Html}
      </div>

      <div class="module-block">
        <h3 class="module-title">模块二：着装专业维度深度解析（服装核心分析）</h3>
        ${module2Html}
      </div>

      <div class="module-block">
        <h3 class="module-title">模块三：整体风格精准定位</h3>
        ${module3Html}
      </div>

      <div class="module-block">
        <h3 class="module-title">模块四：门店落地搭配与货品方案</h3>
        ${module4Html}
      </div>

      <div class="module-block">
        <h3 class="module-title">模块五：门店运营落地总结</h3>
        ${module5Html}
      </div>
    </div>
  `;

  // 完整HTML报告
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<!-- Generated by Trae Work -->
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>服装消费者画像分析报告 - ${dateStr}</title>
<style>
  :root {
    --bg: #f8f7f4;
    --surface: #ffffff;
    --ink: #2d2a26;
    --muted: #8a8580;
    --border: #e8e4df;
    --accent: #c4956a;
    --accent2: #7b9e87;
    --error: #d4726a;
    --success: #7b9e87;
    --warning: #d4a36a;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    background: var(--bg);
    color: var(--ink);
    line-height: 1.6;
    padding: 2rem;
  }
  .container { max-width: 1200px; margin: 0 auto; }
  
  /* 报告头部 */
  .report-header {
    background: linear-gradient(135deg, var(--surface) 0%, #f0ede8 100%);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 3rem 2rem;
    text-align: center;
    margin-bottom: 2rem;
    position: relative;
    overflow: hidden;
  }
  .report-header::before {
    content: '';
    position: absolute;
    top: -50%; left: -50%;
    width: 200%; height: 200%;
    background: radial-gradient(circle at 30% 50%, rgba(196,149,106,0.06) 0%, transparent 50%),
                radial-gradient(circle at 70% 50%, rgba(123,158,135,0.06) 0%, transparent 50%);
  }
  .report-header h1 {
    font-size: 2rem;
    font-weight: 700;
    color: var(--ink);
    margin-bottom: 0.5rem;
    position: relative;
  }
  .report-header .subtitle {
    font-size: 1rem;
    color: var(--muted);
    position: relative;
  }
  .report-header .report-time {
    font-size: 0.9rem;
    color: var(--muted);
    margin-top: 1rem;
    position: relative;
  }

  /* 统计卡片 */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
  }
  .stat-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1.5rem;
    text-align: center;
    box-shadow: 0 1px 3px rgba(45,42,38,0.06);
  }
  .stat-value {
    font-size: 2.5rem;
    font-weight: 700;
    line-height: 1.2;
  }
  .stat-value.accent { color: var(--accent); }
  .stat-value.success { color: var(--success); }
  .stat-value.warning { color: var(--warning); }
  .stat-value.error { color: var(--error); }
  .stat-label {
    font-size: 0.9rem;
    color: var(--muted);
    margin-top: 0.5rem;
  }

  /* 成功率进度条 */
  .progress-section {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1.5rem;
    margin-bottom: 2rem;
  }
  .progress-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.75rem;
  }
  .progress-label { font-weight: 600; }
  .progress-value { color: var(--accent); font-weight: 600; }
  .progress-bar {
    height: 12px;
    background: var(--border);
    border-radius: 6px;
    overflow: hidden;
  }
  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--accent2), var(--accent));
    border-radius: 6px;
    transition: width 0.5s ease;
  }

  /* 章节标题 */
  .section-title {
    font-size: 1.35rem;
    font-weight: 700;
    color: var(--ink);
    margin: 2.5rem 0 1.25rem;
    padding-bottom: 0.5rem;
    border-bottom: 2px solid var(--accent);
    display: inline-block;
  }

  /* 图表网格 */
  .charts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
    gap: 1.25rem;
    margin-bottom: 2rem;
  }
  .chart-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1.25rem;
    box-shadow: 0 1px 3px rgba(45,42,38,0.06);
  }
  .chart-title {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 1rem;
    color: var(--ink);
  }

  /* 条形图 */
  .bar-chart { display: flex; flex-direction: column; gap: 0.6rem; }
  .bar-row {
    display: grid;
    grid-template-columns: 100px 1fr 80px;
    gap: 0.75rem;
    align-items: center;
  }
  .bar-label {
    font-size: 0.85rem;
    color: var(--ink);
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .bar-track {
    height: 24px;
    background: var(--bg);
    border-radius: 12px;
    overflow: hidden;
  }
  .bar-fill {
    height: 100%;
    border-radius: 12px;
    transition: width 0.5s ease;
    opacity: 0.85;
  }
  .bar-value {
    font-size: 0.8rem;
    color: var(--muted);
    text-align: left;
  }

  /* 饼图 */
  .pie-chart-card { display: flex; flex-direction: column; align-items: center; }
  .pie-container { margin: 1rem 0; }
  .pie {
    width: 180px;
    height: 180px;
    border-radius: 50%;
    box-shadow: 0 4px 12px rgba(45,42,38,0.1);
  }
  .pie-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: center;
    margin-top: 1rem;
  }
  .legend-item {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.8rem;
  }
  .legend-color {
    width: 12px;
    height: 12px;
    border-radius: 3px;
  }
  .legend-label { color: var(--ink); }
  .legend-value { color: var(--muted); }

  /* 图片网格 */
  .images-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
  }
  .image-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(45,42,38,0.06);
  }
  .image-thumb {
    position: relative;
    width: 100%;
    height: 200px;
    background: var(--bg);
  }
  .image-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .no-image {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--muted);
    font-size: 0.9rem;
  }
  .image-status {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    padding: 0.2rem 0.6rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 500;
  }
  .status-success { background: rgba(123,158,135,0.9); color: #fff; }
  .status-review { background: rgba(212,163,106,0.9); color: #fff; }
  .status-failed { background: rgba(212,114,106,0.9); color: #fff; }
  .image-info { padding: 0.75rem; }
  .image-name {
    font-size: 0.85rem;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-bottom: 0.5rem;
  }
  .image-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  .img-tag {
    font-size: 0.72rem;
    padding: 0.15rem 0.5rem;
    background: linear-gradient(135deg, rgba(196,149,106,0.1), rgba(123,158,135,0.1));
    border-radius: 10px;
    color: var(--ink);
  }

  /* 数据表格 */
  .table-wrapper {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(45,42,38,0.06);
    margin-bottom: 2rem;
  }
  .data-table {
    width: 100%;
    border-collapse: collapse;
  }
  .data-table th {
    background: linear-gradient(135deg, rgba(196,149,106,0.06), rgba(123,158,135,0.06));
    padding: 0.85rem 0.75rem;
    text-align: left;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--ink);
    border-bottom: 1px solid var(--border);
    white-space: nowrap;
  }
  .data-table td {
    padding: 0.75rem;
    font-size: 0.85rem;
    border-bottom: 1px solid var(--border);
    color: var(--ink);
  }
  .data-table tr:last-child td { border-bottom: none; }
  .data-table tr:hover { background: rgba(196,149,106,0.03); }
  .filename-cell {
    max-width: 200px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .table-status {
    display: inline-block;
    padding: 0.15rem 0.5rem;
    border-radius: 10px;
    font-size: 0.75rem;
    font-weight: 500;
  }
  .table-status.status-success { background: rgba(123,158,135,0.12); color: var(--success); }
  .table-status.status-review { background: rgba(212,163,106,0.12); color: var(--warning); }
  .table-status.status-failed { background: rgba(212,114,106,0.12); color: var(--error); }

  /* 页脚 */
  .report-footer {
    text-align: center;
    padding: 2rem;
    color: var(--muted);
    font-size: 0.85rem;
    border-top: 1px solid var(--border);
    margin-top: 3rem;
  }

  /* 响应式 */
  @media (max-width: 768px) {
    body { padding: 1rem; }
    .report-header { padding: 2rem 1rem; }
    .report-header h1 { font-size: 1.5rem; }
    .charts-grid { grid-template-columns: 1fr; }
    .bar-row { grid-template-columns: 80px 1fr 70px; gap: 0.5rem; }
    .bar-label { font-size: 0.8rem; }
    .images-grid { grid-template-columns: repeat(2, 1fr); }
    .stats-grid { grid-template-columns: repeat(2, 1fr); }
    .text-report-card { padding: 1.25rem; }
    .report-main-title { font-size: 1.25rem; }
    .module-title { font-size: 1rem; }
    .analysis-paragraph, .analysis-list li { font-size: 0.9rem; }
  }
  @media print {
    body { background: #fff; padding: 0; }
    .chart-card, .stat-card, .image-card, .table-wrapper, .progress-section, .text-report-card, .module-block { break-inside: avoid; }
  }

  /* 文字报告样式 */
  .text-report-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 2rem;
    margin-bottom: 2rem;
    box-shadow: 0 1px 3px rgba(45,42,38,0.06);
  }
  .report-title-block {
    text-align: center;
    padding-bottom: 1.5rem;
    margin-bottom: 2rem;
    border-bottom: 2px solid var(--accent);
  }
  .report-main-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--ink);
    margin-bottom: 0.5rem;
  }
  .report-sub-info {
    font-size: 0.9rem;
    color: var(--muted);
  }
  .module-block {
    margin-bottom: 2rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px dashed var(--border);
  }
  .module-block:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
  }
  .module-title {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--accent);
    margin-bottom: 1rem;
    padding-left: 0.75rem;
    border-left: 4px solid var(--accent);
  }
  .module-subtitle {
    font-size: 1rem;
    font-weight: 600;
    color: var(--ink);
    margin: 1.25rem 0 0.75rem;
  }
  .text-section {
    padding-left: 0.5rem;
  }
  .analysis-paragraph {
    font-size: 0.95rem;
    line-height: 1.8;
    color: var(--ink);
    margin-bottom: 0.75rem;
    text-indent: 2em;
  }
  .analysis-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .analysis-list li {
    font-size: 0.95rem;
    line-height: 1.8;
    color: var(--ink);
    margin-bottom: 0.5rem;
    padding-left: 1.25rem;
    position: relative;
  }
  .analysis-list li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0.7em;
    width: 6px;
    height: 6px;
    background: var(--accent);
    border-radius: 50%;
  }
  .analysis-list li strong {
    color: var(--ink);
    font-weight: 600;
  }
  .style-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0.75rem 0;
  }
  .style-tag {
    font-size: 0.85rem;
    padding: 0.35rem 0.85rem;
    background: linear-gradient(135deg, rgba(196,149,106,0.12), rgba(123,158,135,0.12));
    border-radius: 20px;
    color: var(--ink);
    font-weight: 500;
  }
</style>
</head>
<body>
<div class="container">
  <!-- 报告头部 -->
  <div class="report-header">
    <h1>服装门店消费者画像分析报告</h1>
    <p class="subtitle">基于AI视觉识别的多维度消费者穿搭分析</p>
    <p class="report-time">生成时间：${now}</p>
  </div>

  <!-- 统计概览 -->
  <div class="stats-grid">
    <div class="stat-card">
      <div class="stat-value accent">${total}</div>
      <div class="stat-label">总图片数</div>
    </div>
    <div class="stat-card">
      <div class="stat-value success">${successCount}</div>
      <div class="stat-label">分析成功</div>
    </div>
    <div class="stat-card">
      <div class="stat-value warning">${reviewCount}</div>
      <div class="stat-label">待复核</div>
    </div>
    <div class="stat-card">
      <div class="stat-value error">${failedCount}</div>
      <div class="stat-label">分析失败</div>
    </div>
  </div>

  <!-- 成功率 -->
  <div class="progress-section">
    <div class="progress-header">
      <span class="progress-label">分析成功率</span>
      <span class="progress-value">${successRate}%</span>
    </div>
    <div class="progress-bar">
      <div class="progress-fill" style="width: ${successRate}%"></div>
    </div>
  </div>

  <!-- 维度分布统计 -->
  <h2 class="section-title">消费者画像分布</h2>
  <div class="charts-grid">
    ${chartsHtml}
  </div>

  <!-- 文字分析报告（按照Word模板） -->
  ${textReportHtml}

  <!-- 图片展示 -->
  <h2 class="section-title">分析图片一览</h2>
  <div class="images-grid">
    ${imagesHtml}
  </div>

  <!-- 详细记录表格 -->
  <h2 class="section-title">详细分析记录</h2>
  <div class="table-wrapper">
    <table class="data-table">
      <thead>
        <tr>
          <th>序号</th>
          <th>文件名</th>
          <th>状态</th>
          <th>年龄段</th>
          <th>穿着品类</th>
          <th>主色彩</th>
          <th>穿衣风格</th>
          <th>分析时间</th>
        </tr>
      </thead>
      <tbody>
        ${tableRowsHtml}
      </tbody>
    </table>
  </div>

  <!-- 页脚 -->
  <div class="report-footer">
    <p>服装门店消费者画像分析系统 &copy; ${new Date().getFullYear()}</p>
    <p style="margin-top:0.5rem;font-size:0.8rem;">本报告由AI自动生成，仅供参考</p>
  </div>
</div>
</body>
</html>`;

  // 保存到历史记录
  saveToHistory({
    total: total,
    success: successCount,
    review: reviewCount,
    failed: failedCount,
    results: analysisResults
  });

  // 下载HTML文件
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `消费者画像分析报告_${dateStr}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast('网页报告已导出并保存至历史档案');
}

// ========== 人工复核（Tab 5） ==========
let currentReviewItem = null;

function updateReviewView() {
  const emptyState = document.getElementById('review-empty');
  const reviewList = document.getElementById('pending-review-list');
  const reviewDetail = document.getElementById('review-detail');

  // 获取需要复核的图片（低置信度或失败）
  const reviewItems = analysisResults.filter(r => r.status === 'review' || r.status === 'failed');

  if (reviewItems.length === 0) {
    emptyState.style.display = 'block';
    reviewList.style.display = 'none';
    reviewDetail.style.display = 'none';
    return;
  }

  emptyState.style.display = 'none';
  reviewList.style.display = 'grid';
  reviewDetail.style.display = 'none';

  reviewList.innerHTML = '';

  reviewItems.forEach(item => {
    const card = document.createElement('div');
    card.className = 'review-item-card';

    const statusText = item.status === 'review' ? '待复核' : '分析失败';
    const statusClass = item.status === 'review' ? 'status-review' : 'status-failed';

    // 计算待确认维度数
    let dimCount = 0;
    if (item.dimensions) {
      dimCount = Object.keys(item.dimensions).length;
    }

    card.innerHTML = `
      <div class="review-item-preview">
        ${item.dataUrl ? `<img src="${item.dataUrl}" alt="${item.name}">` : '<div style="padding:2rem;text-align:center;color:var(--muted);">图片不可用</div>'}
      </div>
      <div class="review-item-info">
        <span class="status-tag ${statusClass}">${statusText}</span>
        <span class="review-item-dims">${dimCount > 0 ? dimCount + '个维度待确认' : 'API调用失败'}</span>
      </div>
    `;
    card.addEventListener('click', () => enterReview(item));
    reviewList.appendChild(card);
  });

  // 绑定返回按钮
  const backBtn = document.getElementById('review-back-btn');
  backBtn.onclick = () => {
    reviewList.style.display = 'grid';
    reviewDetail.style.display = 'none';
    currentReviewItem = null;
  };
}

function enterReview(item) {
  currentReviewItem = item;
  const reviewList = document.getElementById('pending-review-list');
  const reviewDetail = document.getElementById('review-detail');

  reviewList.style.display = 'none';
  reviewDetail.style.display = 'block';

  // 渲染复核详情头部
  const header = document.getElementById('review-detail-header');
  const statusText = item.status === 'review' ? '待复核' : '分析失败';
  const statusClass = item.status === 'review' ? 'status-review' : 'status-failed';

  header.innerHTML = `
    <div class="review-detail-preview" onclick="openImagePreview('${item.dataUrl ? item.dataUrl.replace(/'/g, "\\'") : ''}')">
      ${item.dataUrl ? `<img src="${item.dataUrl}" alt="${item.name}" class="clickable-image">` : ''}
    </div>
    <div>
      <div style="font-weight:600;font-size:1rem;margin-bottom:0.5rem;">${item.name}</div>
      <span class="status-tag ${statusClass}">${statusText}</span>
      ${item.errorMessage ? `<div style="font-size:0.82rem;color:var(--error);margin-top:0.5rem;">错误: ${item.errorMessage}</div>` : ''}
    </div>
  `;

  // 渲染各维度复核选项
  const formContainer = document.getElementById('review-form');
  formContainer.innerHTML = '';

  if (item.dimensions) {
    Object.entries(item.dimensions).forEach(([dimName, dimData]) => {
      const lib = keywordLibrary[dimName];
      if (!lib) return;

      const section = document.createElement('div');
      section.className = 'review-section';

      const confStr = dimData.confidence !== undefined ? `${(dimData.confidence * 100).toFixed(0)}%` : '-';

      const sectionHeader = document.createElement('div');
      sectionHeader.className = 'review-section-header';
      sectionHeader.innerHTML = `
        <span class="review-dim-name">${dimName}</span>
        <span class="review-confidence">AI置信度: ${confStr}</span>
        <span class="review-original">原始值: ${dimData.value}</span>
      `;

      const optionsContainer = document.createElement('div');
      optionsContainer.className = 'review-options';

      // 处理多选值（用顿号、分隔）
      const selectedValues = dimData.value ? dimData.value.split(/[、,，]/).map(v => v.trim()).filter(v => v) : [];
      
      lib.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'review-option-btn';
        // 多选时检查是否在选中列表中，单选时直接比较
        if (lib.type === 'multiple') {
          if (selectedValues.includes(opt)) {
            btn.classList.add('selected');
          }
        } else {
          if (opt === dimData.value) {
            btn.classList.add('selected');
          }
        }
        btn.textContent = opt;
        btn.addEventListener('click', () => {
          if (lib.type === 'single') {
            optionsContainer.querySelectorAll('.review-option-btn').forEach(b => b.classList.remove('selected'));
          }
          btn.classList.toggle('selected');
        });
        optionsContainer.appendChild(btn);
      });

      section.appendChild(sectionHeader);
      section.appendChild(optionsContainer);
      formContainer.appendChild(section);
    });
  } else {
    formContainer.innerHTML = '<div style="padding:2rem;text-align:center;color:var(--muted);">该图片分析失败，无维度数据可供复核</div>';
  }

  // 提交按钮事件
  const submitBtn = document.getElementById('review-submit-btn');
  submitBtn.textContent = '确认并归档';
  submitBtn.disabled = false;
  submitBtn.classList.remove('disabled');
  submitBtn.onclick = () => submitReview(item);

  // 清空日志
  const logContainer = document.getElementById('review-log');
  logContainer.innerHTML = '<div class="log-placeholder">复核操作日志将在此显示</div>';
}

function submitReview(item) {
  if (!item.dimensions) {
    // 失败的图片直接归档
    item.status = 'archived';
    updateReviewStatus(item);
    // 自动处理下一张
    setTimeout(() => autoNextReview(item), 1200);
    return;
  }

  // 收集复核结果
  const formContainer = document.getElementById('review-form');
  const sections = formContainer.querySelectorAll('.review-section');
  const changes = [];

  sections.forEach(section => {
    const dimName = section.querySelector('.review-dim-name').textContent;
    const originalValue = section.querySelector('.review-original').textContent.replace('原始值: ', '');
    const selectedBtns = section.querySelectorAll('.review-option-btn.selected');
    const selectedValues = Array.from(selectedBtns).map(b => b.textContent);
    const newValue = selectedValues.join('、');

    if (newValue !== originalValue) {
      changes.push({ dimension: dimName, from: originalValue, to: newValue });

      // 更新维度数据
      if (item.dimensions[dimName]) {
        item.dimensions[dimName].value = newValue;
        item.dimensions[dimName].confidence = 1.0; // 人工复核后置信度设为1
      }
    }
  });

  // 更新状态
  item.status = 'success'; // 复核后视为成功
  updateReviewStatus(item);

  // 同步更新uploadedImages中的状态
  const uploadedImg = uploadedImages.find(i => i.id === item.id);
  if (uploadedImg) {
    uploadedImg.status = 'success';
    uploadedImg.dimensions = item.dimensions;
  }

  // 添加日志
  const logContainer = document.getElementById('review-log');
  const timestamp = new Date().toLocaleString('zh-CN');
  let logHtml = `<div class="log-entry">
    <span class="log-time">${timestamp}</span>
    <span class="log-action">复核完成</span>
  </div>`;

  if (changes.length > 0) {
    logHtml += `<div class="log-entry">
      <span class="log-time">${timestamp}</span>
      <span class="log-action">修改了 ${changes.length} 个维度：</span>
    </div>`;
    changes.forEach(c => {
      logHtml += `<div class="log-entry log-detail">
        <span class="log-change">${c.dimension}: ${c.from} → ${c.to}</span>
      </div>`;
    });
  } else {
    logHtml += `<div class="log-entry">
      <span class="log-time">${timestamp}</span>
      <span class="log-action">确认AI分析结果，无需修改</span>
    </div>`;
  }

  logHtml += `<div class="log-entry">
    <span class="log-time">${timestamp}</span>
    <span class="log-action" style="color:var(--success);">已归档至数据库</span>
  </div>`;

  logContainer.innerHTML = logHtml;

  showToast('复核完成，即将处理下一张...');
  
  // 自动跳转到下一张待复核图片
  setTimeout(() => autoNextReview(item), 1200);
}

// 自动处理下一张待复核图片
function autoNextReview(currentItem) {
  // 从analysisResults中查找下一张待复核的图片
  const reviewItems = analysisResults.filter(r => r.status === 'review');
  if (reviewItems.length > 0) {
    // 还有待复核的，打开下一张
    showReviewDetail(reviewItems[0]);
    showToast(`已自动跳转至下一张，还剩 ${reviewItems.length} 张待复核`);
  } else {
    // 没有待复核的了，返回列表并刷新统计
    showToast('所有待复核图片已处理完毕！');
    document.getElementById('review-detail').style.display = 'none';
    document.getElementById('pending-review-list').style.display = 'grid';
    updateReviewView();
    updateStatsView();
    // 如果有图表初始化函数，刷新图表
    if (typeof initCharts === 'function') {
      setTimeout(() => initCharts(), 200);
    }
  }
}

function updateReviewStatus(item) {
  const statusEl = document.querySelector('#review-detail-header .status-tag');
  if (statusEl) {
    statusEl.className = 'status-tag status-success';
    statusEl.textContent = '已归档';
  }

  const submitBtn = document.getElementById('review-submit-btn');
  submitBtn.textContent = '已归档';
  submitBtn.disabled = true;
  submitBtn.classList.add('disabled');
}

// ========== 图片放大预览功能 ==========
function openImagePreview(imgSrc) {
  const modal = document.getElementById('image-preview-modal');
  const img = document.getElementById('image-preview-img');
  img.src = imgSrc;
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeImagePreview(event) {
  // 如果点击的是关闭按钮或遮罩层（不是图片本身），则关闭
  if (!event || event.target === document.getElementById('image-preview-modal') || 
      event.target.classList.contains('image-preview-close') ||
      event.target.tagName === 'IMG') {
    const modal = document.getElementById('image-preview-modal');
    modal.classList.remove('show');
    document.body.style.overflow = '';
  }
}

// ESC键关闭预览
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeImagePreview();
  }
});

// ========== 全局分页函数（供HTML onclick调用） ==========
// 渲染带分页的全部记录列表
function renderAllRecordsWithPagination() {
  const allList = document.getElementById('all-records-list');
  const paginationDiv = document.getElementById('all-records-pagination');
  const pageInfo = document.getElementById('page-info');
  const prevBtn = document.getElementById('prev-page-btn');
  const nextBtn = document.getElementById('next-page-btn');
  const pageSizeSelect = document.getElementById('page-size-select');

  if (!allList || !paginationDiv) return;

  // 使用当前显示结果列表（支持门店过滤）
  const resultsToShow = currentDisplayResults.length > 0 ? currentDisplayResults : analysisResults;
  const totalItems = resultsToShow.length;
  
  // 如果数据量小于等于1页的数量，不显示分页控件
  if (totalItems <= pagination.pageSize) {
    paginationDiv.style.display = 'none';
    pagination.currentPage = 1;
  } else {
    paginationDiv.style.display = 'flex';
  }

  // 计算总页数
  const totalPages = Math.max(1, Math.ceil(totalItems / pagination.pageSize));
  
  // 确保当前页在有效范围内
  if (pagination.currentPage > totalPages) pagination.currentPage = totalPages;
  if (pagination.currentPage < 1) pagination.currentPage = 1;

  // 计算当前页数据范围
  const startIndex = (pagination.currentPage - 1) * pagination.pageSize;
  const endIndex = Math.min(startIndex + pagination.pageSize, totalItems);
  const pageItems = resultsToShow.slice(startIndex, endIndex);

  // 渲染表格内容
  allList.innerHTML = '';
  pageItems.forEach(item => {
    const statusClass = item.status === 'success' ? 'status-success' : item.status === 'review' ? 'status-review' : 'status-failed';
    const statusText = item.status === 'success' ? '成功' : item.status === 'review' ? '需复核' : '失败';
    const age = getDimVal(item, '年龄段');
    const category = getDimVal(item, '穿着品类');
    const color = getDimVal(item, '主色彩');
    const style = getDimVal(item, '穿衣风格');

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.id}</td>
      <td>${item.name}</td>
      <td><span class="status-tag ${statusClass}">${statusText}</span></td>
      <td>${age}</td>
      <td>${category}</td>
      <td>${color}</td>
      <td>${style}</td>
      <td>${item.analysisTime}</td>
    `;
    allList.appendChild(row);
  });

  // 更新分页信息
  if (pageInfo) {
    pageInfo.textContent = `第 ${pagination.currentPage} / ${totalPages} 页 (共 ${totalItems} 条)`;
  }
  
  // 更新按钮状态
  if (prevBtn) prevBtn.disabled = pagination.currentPage <= 1;
  if (nextBtn) nextBtn.disabled = pagination.currentPage >= totalPages;
  
  // 更新每页条数选择器
  if (pageSizeSelect) {
    pageSizeSelect.value = pagination.pageSize.toString();
  }
}

// 翻页
function changePage(delta) {
  const resultsToShow = currentDisplayResults.length > 0 ? currentDisplayResults : analysisResults;
  const totalPages = Math.max(1, Math.ceil(resultsToShow.length / pagination.pageSize));
  pagination.currentPage = Math.max(1, Math.min(totalPages, pagination.currentPage + delta));
  renderAllRecordsWithPagination();
}

// 改变每页显示条数
function changePageSize() {
  const select = document.getElementById('page-size-select');
  if (select) {
    pagination.pageSize = parseInt(select.value) || 20;
    pagination.currentPage = 1; // 切换每页条数时回到第一页
    renderAllRecordsWithPagination();
  }
}

// ========== 门店管理功能 ==========
// 初始化门店
function initStores() {
  loadStores();
  renderStoreSelector();
  updateCompareTab();
}

// 从localStorage加载门店数据
function loadStores() {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) {
      stores = JSON.parse(saved);
    } else {
      // 默认创建一个"默认门店"
      stores = [{
        id: 'store_default',
        name: '默认门店',
        desc: '系统默认门店',
        colorIndex: 0,
        createdAt: new Date().toISOString()
      }];
      saveStores();
    }
  } catch (e) {
    stores = [];
  }
}

// 保存门店到localStorage
function saveStores() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(stores));
  } catch (e) {
    console.error('保存门店失败:', e);
  }
}

// 渲染门店选择器
function renderStoreSelector() {
  const select = document.getElementById('current-store-select');
  const hint = document.getElementById('store-hint');
  if (!select) return;

  // 保存当前选中值
  const currentVal = currentStoreId;
  select.innerHTML = '<option value="">-- 请选择门店 --</option>';
  
  stores.forEach(store => {
    const option = document.createElement('option');
    option.value = store.id;
    option.textContent = store.name;
    select.appendChild(option);
  });

  // 恢复选中
  if (currentVal && stores.find(s => s.id === currentVal)) {
    select.value = currentVal;
  } else if (stores.length > 0) {
    // 默认选中第一个门店
    currentStoreId = stores[0].id;
    select.value = currentStoreId;
  }

  updateStoreHint();
}

// 更新门店提示信息
function updateStoreHint() {
  const hint = document.getElementById('store-hint');
  if (!hint) return;

  if (!currentStoreId) {
    hint.textContent = '请先选择或新建门店，上传的图片将自动绑定到该门店';
    hint.style.color = 'var(--error)';
  } else {
    const store = stores.find(s => s.id === currentStoreId);
    const storeResults = analysisResults.filter(r => r.storeId === currentStoreId);
    if (store) {
      hint.innerHTML = `当前门店：<strong style="color:${storeColors[store.colorIndex % storeColors.length]}">${store.name}</strong>（已有 ${storeResults.length} 条分析记录）`;
      hint.style.color = 'var(--muted)';
    }
  }
}

// 切换门店
function switchStore(storeId) {
  currentStoreId = storeId || null;
  updateStoreHint();
  // 重新渲染数据看板，只显示当前门店数据
  if (analysisResults.length > 0) {
    pagination.currentPage = 1; // 切换门店时回到第一页
    updateStatsView();
    if (typeof initCharts === 'function') {
      setTimeout(() => initCharts(), 100);
    }
  }
}

// 显示新建门店模态框
function showAddStoreModal() {
  document.getElementById('new-store-name').value = '';
  document.getElementById('new-store-desc').value = '';
  document.getElementById('add-store-modal').style.display = 'flex';
  document.getElementById('new-store-name').focus();
}

// 添加门店
function addStore() {
  const nameInput = document.getElementById('new-store-name');
  const descInput = document.getElementById('new-store-desc');
  const name = nameInput.value.trim();
  
  if (!name) {
    alert('请输入门店名称');
    return;
  }

  // 检查重名
  if (stores.find(s => s.name === name)) {
    alert('已存在同名门店');
    return;
  }

  const newStore = {
    id: 'store_' + Date.now(),
    name: name,
    desc: descInput.value.trim(),
    colorIndex: stores.length % storeColors.length,
    createdAt: new Date().toISOString()
  };

  stores.push(newStore);
  saveStores();
  renderStoreSelector();
  closeModal('add-store-modal');
  updateCompareTab();

  // 自动切换到新门店
  currentStoreId = newStore.id;
  document.getElementById('current-store-select').value = newStore.id;
  updateStoreHint();
}

// 管理门店
function manageStores() {
  const listDiv = document.getElementById('manage-store-list');
  if (!listDiv) return;

  listDiv.innerHTML = '';
  
  if (stores.length === 0) {
    listDiv.innerHTML = '<p style="color:var(--muted);text-align:center;padding:2rem;">暂无门店</p>';
  } else {
    stores.forEach(store => {
      const storeResults = analysisResults.filter(r => r.storeId === store.id);
      const color = storeColors[store.colorIndex % storeColors.length];
      const item = document.createElement('div');
      item.className = 'store-list-item';
      item.innerHTML = `
        <div class="store-list-item-info">
          <div class="compare-store-color" style="background:${color}"></div>
          <div>
            <div class="store-list-item-name">${store.name}</div>
            <div class="store-list-item-count">${store.desc || '无描述'} · ${storeResults.length}条记录</div>
          </div>
        </div>
        <div class="store-list-item-actions">
          <button class="btn-secondary btn-icon" onclick="switchStore('${store.id}');closeModal('manage-store-modal');">切换</button>
          <button class="btn-secondary btn-icon" onclick="deleteStore('${store.id}')">删除</button>
        </div>
      `;
      listDiv.appendChild(item);
    });
  }

  document.getElementById('manage-store-modal').style.display = 'flex';
}

// 删除门店
function deleteStore(storeId) {
  const store = stores.find(s => s.id === storeId);
  if (!store) return;

  const storeResults = analysisResults.filter(r => r.storeId === storeId);
  let confirmMsg = `确定要删除门店"${store.name}"吗？`;
  if (storeResults.length > 0) {
    confirmMsg += `\n注意：该门店下有 ${storeResults.length} 条分析记录，删除门店不会删除记录，但记录将不再关联门店。`;
  }
  
  if (!confirm(confirmMsg)) return;

  stores = stores.filter(s => s.id !== storeId);
  saveStores();
  
  // 如果删除的是当前选中门店，切换到第一个门店
  if (currentStoreId === storeId) {
    currentStoreId = stores.length > 0 ? stores[0].id : null;
  }
  
  renderStoreSelector();
  manageStores(); // 刷新管理列表
  updateCompareTab();
}

// 关闭模态框
function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

// 点击模态框遮罩关闭
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.style.display = 'none';
  }
});

// ========== 多门店对比功能 ==========
let selectedCompareStores = [];

// 更新对比Tab状态
function updateCompareTab() {
  const emptyDiv = document.getElementById('compare-empty');
  const contentDiv = document.getElementById('compare-content');
  const exportBtn = document.getElementById('export-compare-btn');
  
  // 重置对比区域显示
  document.getElementById('compare-overview').style.display = 'none';
  document.getElementById('compare-charts').style.display = 'none';
  document.getElementById('compare-text-report').style.display = 'none';
  if (exportBtn) exportBtn.style.display = 'none';
  
  // 获取有数据的门店
  const storesWithData = stores.filter(store => {
    return analysisResults.filter(r => r.storeId === store.id && (r.status === 'success' || r.status === 'review')).length > 0;
  });

  if (storesWithData.length < 2) {
    emptyDiv.style.display = 'flex';
    contentDiv.style.display = 'none';
    return;
  }

  emptyDiv.style.display = 'none';
  contentDiv.style.display = 'block';

  // 渲染门店选择列表
  const listDiv = document.getElementById('compare-store-list');
  listDiv.innerHTML = '';
  selectedCompareStores = [];

  storesWithData.forEach((store, index) => {
    // 默认选中前2个门店
    if (index < 2) {
      selectedCompareStores.push(store.id);
    }
    const color = storeColors[store.colorIndex % storeColors.length];
    const storeResults = analysisResults.filter(r => r.storeId === store.id && (r.status === 'success' || r.status === 'review'));
    const isSelected = index < 2;
    
    const checkbox = document.createElement('div');
    checkbox.className = 'compare-store-checkbox' + (isSelected ? ' selected' : '');
    checkbox.dataset.storeId = store.id;
    checkbox.innerHTML = `
      <input type="checkbox" ${isSelected ? 'checked' : ''} style="accent-color:${color}">
      <div class="compare-store-color" style="background:${color}"></div>
      <span>${store.name}</span>
      <span style="color:var(--muted);font-size:0.82rem;">(${storeResults.length}条)</span>
    `;
    checkbox.addEventListener('click', () => {
      toggleCompareStore(store.id, checkbox);
    });
    listDiv.appendChild(checkbox);
  });
}

// 切换对比门店选择
function toggleCompareStore(storeId, element) {
  const checkbox = element.querySelector('input[type="checkbox"]');
  const isSelected = selectedCompareStores.includes(storeId);

  if (isSelected) {
    // 取消选择
    selectedCompareStores = selectedCompareStores.filter(id => id !== storeId);
    element.classList.remove('selected');
    checkbox.checked = false;
  } else {
    // 选择（最多4个）
    if (selectedCompareStores.length >= 4) {
      alert('最多选择4个门店进行对比');
      return;
    }
    selectedCompareStores.push(storeId);
    element.classList.add('selected');
    checkbox.checked = true;
  }
}

// 获取指定门店的有效分析结果
function getStoreResults(storeId) {
  return analysisResults.filter(r => r.storeId === storeId && (r.status === 'success' || r.status === 'review'));
}

// 统计指定门店某个维度的分布
function getStoreDimStats(storeId, dimName, isMultiple = false) {
  const results = getStoreResults(storeId);
  const stats = {};
  let total = 0;

  results.forEach(r => {
    if (!r.dimensions || !r.dimensions[dimName]) return;
    const val = r.dimensions[dimName].value;
    if (!val || val === '-' || val === '不适用') return;
    
    if (isMultiple) {
      const items = splitMultiValue(val);
      items.forEach(item => {
        stats[item] = (stats[item] || 0) + 1;
        total++;
      });
    } else {
      stats[val] = (stats[val] || 0) + 1;
      total++;
    }
  });

  return { stats, total };
}

// 生成对比报告
function generateComparison() {
  if (selectedCompareStores.length < 2) {
    alert('请至少选择2个门店进行对比');
    return;
  }

  // 显示对比区域
  document.getElementById('compare-overview').style.display = 'grid';
  document.getElementById('compare-charts').style.display = 'block';
  document.getElementById('compare-text-report').style.display = 'block';
  document.getElementById('export-compare-btn').style.display = 'inline-block';

  // 渲染概览卡片
  renderCompareOverview();
  
  // 渲染对比图表
  renderCompareCharts();
  
  // 渲染文字对比分析
  renderCompareTextReport();
}

// 渲染对比概览
function renderCompareOverview() {
  const overviewDiv = document.getElementById('compare-overview');
  overviewDiv.innerHTML = '';

  selectedCompareStores.forEach(storeId => {
    const store = stores.find(s => s.id === storeId);
    if (!store) return;
    const color = storeColors[store.colorIndex % storeColors.length];
    const results = getStoreResults(storeId);

    // 计算该门店top风格和top品类
    const styleStats = getStoreDimStats(storeId, '穿衣风格');
    const categoryStats = getStoreDimStats(storeId, '穿着品类', true);
    const colorStats = getStoreDimStats(storeId, '主色彩');

    const topStyle = Object.entries(styleStats.stats).sort((a,b) => b[1]-a[1])[0];
    const topCategory = Object.entries(categoryStats.stats).sort((a,b) => b[1]-a[1])[0];
    const topColor = Object.entries(colorStats.stats).sort((a,b) => b[1]-a[1])[0];

    const card = document.createElement('div');
    card.className = 'compare-overview-card';
    card.innerHTML = `
      <div class="store-name">
        <div class="compare-store-color" style="background:${color}"></div>
        ${store.name}
      </div>
      <div class="store-stat">样本量：<strong>${results.length} 张</strong></div>
      <div class="store-stat">主力风格：<strong>${topStyle ? topStyle[0] : '-'}</strong></div>
      <div class="store-stat">主力品类：<strong>${topCategory ? topCategory[0] : '-'}</strong></div>
      <div class="store-stat">偏好色彩：<strong>${topColor ? topColor[0] : '-'}</strong></div>
    `;
    overviewDiv.appendChild(card);
  });
}

// 渲染对比图表
function renderCompareCharts() {
  // 年龄段对比
  initCompareAgeChart();
  // 品类对比
  initCompareCategoryChart();
  // 色彩对比
  initCompareColorChart();
  // 风格对比
  initCompareStyleChart();
}

// 年龄段对比图
function initCompareAgeChart() {
  const dom = document.getElementById('chart-compare-age');
  if (!dom) return;
  const chart = echarts.init(dom);
  
  const ageOrder = ['20岁以下', '20-30岁', '30-40岁', '40-50岁', '50岁以上'];
  const series = selectedCompareStores.map(storeId => {
    const store = stores.find(s => s.id === storeId);
    const color = storeColors[store.colorIndex % storeColors.length];
    const { stats, total } = getStoreDimStats(storeId, '年龄段');
    return {
      name: store.name,
      type: 'bar',
      data: ageOrder.map(age => total > 0 ? Math.round((stats[age] || 0) / total * 100) : 0),
      itemStyle: { color: color }
    };
  });

  chart.setOption({
    title: { text: '年龄段分布对比', left: 'center', textStyle: { fontSize: 14, fontWeight: 600 } },
    tooltip: { trigger: 'axis', formatter: (params) => {
      let res = params[0].axisValue + '<br/>';
      params.forEach(p => { res += `${p.marker} ${p.seriesName}: ${p.value}%<br/>`; });
      return res;
    }},
    legend: { bottom: 0 },
    grid: { top: 40, left: 50, right: 20, bottom: 50 },
    xAxis: { type: 'category', data: ageOrder, axisLabel: { fontSize: 11 } },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
    series: series
  });
}

// 品类对比图（取各门店Top品类，合并后对比）
function initCompareCategoryChart() {
  const dom = document.getElementById('chart-compare-category');
  if (!dom) return;
  const chart = echarts.init(dom);
  
  // 获取所有门店的Top 8品类
  const allCategories = new Set();
  const storeCatData = {};
  
  selectedCompareStores.forEach(storeId => {
    const { stats, total } = getStoreDimStats(storeId, '穿着品类', true);
    storeCatData[storeId] = { stats, total };
    const topCats = Object.entries(stats).sort((a,b) => b[1]-a[1]).slice(0, 6);
    topCats.forEach(([cat]) => allCategories.add(cat));
  });

  const catList = Array.from(allCategories);
  const series = selectedCompareStores.map(storeId => {
    const store = stores.find(s => s.id === storeId);
    const color = storeColors[store.colorIndex % storeColors.length];
    const { stats, total } = storeCatData[storeId];
    return {
      name: store.name,
      type: 'bar',
      data: catList.map(cat => total > 0 ? Math.round((stats[cat] || 0) / total * 100) : 0),
      itemStyle: { color: color }
    };
  });

  chart.setOption({
    title: { text: '穿着品类Top对比', left: 'center', textStyle: { fontSize: 14, fontWeight: 600 } },
    tooltip: { trigger: 'axis', formatter: (params) => {
      let res = params[0].axisValue + '<br/>';
      params.forEach(p => { res += `${p.marker} ${p.seriesName}: ${p.value}%<br/>`; });
      return res;
    }},
    legend: { bottom: 0 },
    grid: { top: 40, left: 50, right: 20, bottom: 50 },
    xAxis: { type: 'category', data: catList, axisLabel: { fontSize: 10, rotate: 30 } },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
    series: series
  });
}

// 主色彩对比
function initCompareColorChart() {
  const dom = document.getElementById('chart-compare-color');
  if (!dom) return;
  const chart = echarts.init(dom);
  
  const series = selectedCompareStores.map(storeId => {
    const store = stores.find(s => s.id === storeId);
    const color = storeColors[store.colorIndex % storeColors.length];
    const { stats, total } = getStoreDimStats(storeId, '主色彩');
    const sorted = Object.entries(stats).sort((a,b) => b[1]-a[1]).slice(0, 8);
    return {
      name: store.name,
      type: 'bar',
      data: sorted.map(([col, cnt]) => ({
        name: col,
        value: total > 0 ? Math.round(cnt / total * 100) : 0
      })),
      itemStyle: { color: color }
    };
  });

  // 合并所有颜色标签
  const allColors = new Set();
  selectedCompareStores.forEach(storeId => {
    const { stats } = getStoreDimStats(storeId, '主色彩');
    Object.entries(stats).sort((a,b) => b[1]-a[1]).slice(0, 8).forEach(([c]) => allColors.add(c));
  });
  const colorList = Array.from(allColors);

  const finalSeries = selectedCompareStores.map(storeId => {
    const store = stores.find(s => s.id === storeId);
    const color = storeColors[store.colorIndex % storeColors.length];
    const { stats, total } = getStoreDimStats(storeId, '主色彩');
    return {
      name: store.name,
      type: 'bar',
      data: colorList.map(col => total > 0 ? Math.round((stats[col] || 0) / total * 100) : 0),
      itemStyle: { color: color }
    };
  });

  chart.setOption({
    title: { text: '主色彩偏好对比', left: 'center', textStyle: { fontSize: 14, fontWeight: 600 } },
    tooltip: { trigger: 'axis', formatter: (params) => {
      let res = params[0].axisValue + '<br/>';
      params.forEach(p => { res += `${p.marker} ${p.seriesName}: ${p.value}%<br/>`; });
      return res;
    }},
    legend: { bottom: 0 },
    grid: { top: 40, left: 50, right: 20, bottom: 50 },
    xAxis: { type: 'category', data: colorList, axisLabel: { fontSize: 10 } },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
    series: finalSeries
  });
}

// 风格对比
function initCompareStyleChart() {
  const dom = document.getElementById('chart-compare-style');
  if (!dom) return;
  const chart = echarts.init(dom);
  
  // 雷达图对比
  const allStyles = new Set();
  selectedCompareStores.forEach(storeId => {
    const { stats } = getStoreDimStats(storeId, '穿衣风格');
    Object.keys(stats).forEach(s => allStyles.add(s));
  });
  const styleList = Array.from(allStyles).slice(0, 8);

  const seriesData = selectedCompareStores.map(storeId => {
    const store = stores.find(s => s.id === storeId);
    const color = storeColors[store.colorIndex % storeColors.length];
    const { stats, total } = getStoreDimStats(storeId, '穿衣风格');
    return {
      name: store.name,
      value: styleList.map(style => total > 0 ? Math.round((stats[style] || 0) / total * 100) : 0),
      itemStyle: { color: color },
      areaStyle: { opacity: 0.15 }
    };
  });

  chart.setOption({
    title: { text: '穿衣风格对比', left: 'center', textStyle: { fontSize: 14, fontWeight: 600 } },
    tooltip: {},
    legend: { bottom: 0 },
    radar: {
      indicator: styleList.map(s => ({ name: s, max: 60 })),
      center: ['50%', '52%'],
      radius: '60%'
    },
    series: [{
      type: 'radar',
      data: seriesData
    }]
  });
}

// 渲染文字对比分析
function renderCompareTextReport() {
  const reportDiv = document.getElementById('compare-text-report');
  let html = '<div class="compare-text-section">';
  html += '<h3 style="margin-top:0;margin-bottom:1.25rem;font-size:1.1rem;">📊 门店客群差异化分析报告</h3>';

  // 年龄段差异
  html += '<div class="compare-dim-section">';
  html += '<div class="compare-dim-title">👥 年龄段差异</div>';
  const ageDiffs = [];
  selectedCompareStores.forEach(storeId => {
    const store = stores.find(s => s.id === storeId);
    const color = storeColors[store.colorIndex % storeColors.length];
    const { stats, total } = getStoreDimStats(storeId, '年龄段');
    const topAge = Object.entries(stats).sort((a,b) => b[1]-a[1])[0];
    if (topAge) {
      ageDiffs.push({ store, color, age: topAge[0], pct: total > 0 ? Math.round(topAge[1]/total*100) : 0 });
    }
  });
  ageDiffs.forEach(d => {
    html += `<div class="compare-diff-item"><span class="store-tag" style="background:${d.color}">${d.store.name}</span> 主力客群为 <strong>${d.age}</strong>，占比约 <strong>${d.pct}%</strong></div>`;
  });
  html += '</div>';

  // 风格差异
  html += '<div class="compare-dim-section">';
  html += '<div class="compare-dim-title">👗 穿衣风格差异</div>';
  selectedCompareStores.forEach(storeId => {
    const store = stores.find(s => s.id === storeId);
    const color = storeColors[store.colorIndex % storeColors.length];
    const { stats, total } = getStoreDimStats(storeId, '穿衣风格');
    const topStyles = Object.entries(stats).sort((a,b) => b[1]-a[1]).slice(0, 2);
    const styleText = topStyles.map(([s, c]) => `${s}(${Math.round(c/total*100)}%)`).join('、');
    html += `<div class="compare-diff-item"><span class="store-tag" style="background:${color}">${store.name}</span> 偏好风格：<strong>${styleText || '-'}</strong></div>`;
  });
  html += '</div>';

  // 品类差异
  html += '<div class="compare-dim-section">';
  html += '<div class="compare-dim-title">👚 穿着品类差异</div>';
  selectedCompareStores.forEach(storeId => {
    const store = stores.find(s => s.id === storeId);
    const color = storeColors[store.colorIndex % storeColors.length];
    const { stats, total } = getStoreDimStats(storeId, '穿着品类', true);
    const topCats = Object.entries(stats).sort((a,b) => b[1]-a[1]).slice(0, 3);
    const catText = topCats.map(([c, n]) => `${c}(${Math.round(n/total*100)}%)`).join('、');
    html += `<div class="compare-diff-item"><span class="store-tag" style="background:${color}">${store.name}</span> 热门品类：<strong>${catText || '-'}</strong></div>`;
  });
  html += '</div>';

  // 色彩差异
  html += '<div class="compare-dim-section">';
  html += '<div class="compare-dim-title">🎨 色彩偏好差异</div>';
  selectedCompareStores.forEach(storeId => {
    const store = stores.find(s => s.id === storeId);
    const color = storeColors[store.colorIndex % storeColors.length];
    const { stats, total } = getStoreDimStats(storeId, '主色彩');
    const topColors = Object.entries(stats).sort((a,b) => b[1]-a[1]).slice(0, 2);
    const colorText = topColors.map(([c, n]) => `${c}(${Math.round(n/total*100)}%)`).join('、');
    html += `<div class="compare-diff-item"><span class="store-tag" style="background:${color}">${store.name}</span> 偏好色彩：<strong>${colorText || '-'}</strong></div>`;
  });
  html += '</div>';

  // 业务建议
  html += '<div class="compare-dim-section">';
  html += '<div class="compare-dim-title">💡 商品企划建议</div>';
  html += '<div class="compare-diff-item">根据以上客群差异，建议：</div>';
  html += '<ul style="padding-left:1.5rem;margin:0.5rem 0;line-height:1.8;font-size:0.9rem;">';
  html += '<li>针对不同门店的客群年龄结构，调整铺货的款式风格和价格带</li>';
  html += '<li>主力风格差异明显的门店，在假模穿搭和橱窗陈列上突出对应风格</li>';
  html += '<li>热门品类在对应门店加大备货深度，减少滞销品类库存</li>';
  html += '<li>色彩偏好可指导门店的主题陈列和搭配推荐方向</li>';
  html += '</ul>';
  html += '</div>';

  html += '</div>';
  reportDiv.innerHTML = html;
}

// ========== 导出多门店对比报告 ==========
function exportComparisonReport() {
  if (selectedCompareStores.length < 2) {
    showToast('请先生成对比报告');
    return;
  }

  const now = new Date().toLocaleString('zh-CN');
  const dateStr = new Date().toISOString().slice(0, 10);
  const storeNames = selectedCompareStores.map(id => {
    const s = stores.find(st => st.id === id);
    return s ? s.name : id;
  });

  // 收集各门店数据
  const storeDataList = selectedCompareStores.map(storeId => {
    const store = stores.find(s => s.id === storeId);
    const color = storeColors[store.colorIndex % storeColors.length];
    const results = getStoreResults(storeId);
    return {
      id: storeId,
      name: store.name,
      color: color,
      results: results,
      ageStats: getStoreDimStats(storeId, '年龄段'),
      categoryStats: getStoreDimStats(storeId, '穿着品类', true),
      colorStats: getStoreDimStats(storeId, '主色彩'),
      styleStats: getStoreDimStats(storeId, '穿衣风格')
    };
  });

  // 生成概览卡片HTML
  let overviewHtml = '<div class="compare-overview-section">';
  overviewHtml += '<h2 class="section-title">门店概览</h2>';
  overviewHtml += '<div class="compare-overview-cards">';
  storeDataList.forEach(d => {
    const topStyle = Object.entries(d.styleStats.stats).sort((a,b) => b[1]-a[1])[0];
    const topCategory = Object.entries(d.categoryStats.stats).sort((a,b) => b[1]-a[1])[0];
    const topColor = Object.entries(d.colorStats.stats).sort((a,b) => b[1]-a[1])[0];
    overviewHtml += `
      <div class="compare-overview-card" style="border-top:4px solid ${d.color}">
        <div class="overview-store-name" style="color:${d.color}">${d.name}</div>
        <div class="overview-stat">样本量：<strong>${d.results.length} 张</strong></div>
        <div class="overview-stat">主力风格：<strong>${topStyle ? topStyle[0] : '-'}</strong></div>
        <div class="overview-stat">主力品类：<strong>${topCategory ? topCategory[0] : '-'}</strong></div>
        <div class="overview-stat">偏好色彩：<strong>${topColor ? topColor[0] : '-'}</strong></div>
      </div>`;
  });
  overviewHtml += '</div></div>';

  // 生成年龄段对比表格
  const ageOrder = ['20岁以下', '20-30岁', '30-40岁', '40-50岁', '50岁以上'];
  let ageTableHtml = `
    <div class="compare-table-section">
      <h3 class="compare-chart-title">年龄段分布对比</h3>
      <table class="compare-table">
        <thead><tr><th>年龄段</th>`;
  storeDataList.forEach(d => {
    ageTableHtml += `<th style="color:${d.color}">${d.name}</th>`;
  });
  ageTableHtml += '</tr></thead><tbody>';
  ageOrder.forEach(age => {
    ageTableHtml += `<tr><td><strong>${age}</strong></td>`;
    storeDataList.forEach(d => {
      const pct = d.ageStats.total > 0 ? Math.round((d.ageStats.stats[age] || 0) / d.ageStats.total * 100) : 0;
      ageTableHtml += `<td>${pct}%</td>`;
    });
    ageTableHtml += '</tr>';
  });
  ageTableHtml += '</tbody></table></div>';

  // 生成品类对比表格（Top 8品类）
  const allCategories = new Set();
  storeDataList.forEach(d => {
    Object.entries(d.categoryStats.stats).sort((a,b) => b[1]-a[1]).slice(0, 6).forEach(([c]) => allCategories.add(c));
  });
  const catList = Array.from(allCategories);
  let catTableHtml = `
    <div class="compare-table-section">
      <h3 class="compare-chart-title">穿着品类Top对比</h3>
      <table class="compare-table">
        <thead><tr><th>品类</th>`;
  storeDataList.forEach(d => {
    catTableHtml += `<th style="color:${d.color}">${d.name}</th>`;
  });
  catTableHtml += '</tr></thead><tbody>';
  catList.forEach(cat => {
    catTableHtml += `<tr><td><strong>${cat}</strong></td>`;
    storeDataList.forEach(d => {
      const pct = d.categoryStats.total > 0 ? Math.round((d.categoryStats.stats[cat] || 0) / d.categoryStats.total * 100) : 0;
      catTableHtml += `<td>${pct}%</td>`;
    });
    catTableHtml += '</tr>';
  });
  catTableHtml += '</tbody></table></div>';

  // 生成色彩对比表格（Top 6色彩）
  const allColors = new Set();
  storeDataList.forEach(d => {
    Object.entries(d.colorStats.stats).sort((a,b) => b[1]-a[1]).slice(0, 6).forEach(([c]) => allColors.add(c));
  });
  const colorList = Array.from(allColors);
  const colorMap = {
    '黑色': '#2d2a26', '白色': '#f5f0eb', '灰色': '#8a8580', '棕色': '#8b6914',
    '驼色': '#c4956a', '米色': '#e8dcc8', '红色': '#d4726a', '粉色': '#e8a0b4',
    '蓝色': '#6b8eb5', '绿色': '#7b9e87', '黄色': '#d4c36a', '紫色': '#9b7bb5',
    '橙色': '#d4956a', '花色': '#c4956a'
  };
  let colorTableHtml = `
    <div class="compare-table-section">
      <h3 class="compare-chart-title">主色彩偏好对比</h3>
      <table class="compare-table">
        <thead><tr><th>色彩</th>`;
  storeDataList.forEach(d => {
    colorTableHtml += `<th style="color:${d.color}">${d.name}</th>`;
  });
  colorTableHtml += '</tr></thead><tbody>';
  colorList.forEach(col => {
    const colorDot = colorMap[col] || '#c4956a';
    colorTableHtml += `<tr><td><strong><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${colorDot};margin-right:6px;vertical-align:middle"></span>${col}</strong></td>`;
    storeDataList.forEach(d => {
      const pct = d.colorStats.total > 0 ? Math.round((d.colorStats.stats[col] || 0) / d.colorStats.total * 100) : 0;
      colorTableHtml += `<td>${pct}%</td>`;
    });
    colorTableHtml += '</tr>';
  });
  colorTableHtml += '</tbody></table></div>';

  // 生成风格对比表格
  const allStyles = new Set();
  storeDataList.forEach(d => {
    Object.keys(d.styleStats.stats).forEach(s => allStyles.add(s));
  });
  const styleList = Array.from(allStyles).slice(0, 8);
  let styleTableHtml = `
    <div class="compare-table-section">
      <h3 class="compare-chart-title">穿衣风格对比</h3>
      <table class="compare-table">
        <thead><tr><th>风格</th>`;
  storeDataList.forEach(d => {
    styleTableHtml += `<th style="color:${d.color}">${d.name}</th>`;
  });
  styleTableHtml += '</tr></thead><tbody>';
  styleList.forEach(style => {
    styleTableHtml += `<tr><td><strong>${style}</strong></td>`;
    storeDataList.forEach(d => {
      const pct = d.styleStats.total > 0 ? Math.round((d.styleStats.stats[style] || 0) / d.styleStats.total * 100) : 0;
      styleTableHtml += `<td>${pct}%</td>`;
    });
    styleTableHtml += '</tr>';
  });
  styleTableHtml += '</tbody></table></div>';

  // 生成文字分析报告
  let textAnalysisHtml = '<div class="compare-text-analysis-section">';
  textAnalysisHtml += '<h2 class="section-title">📊 客群差异化分析与建议</h2>';

  // 年龄段差异
  textAnalysisHtml += '<div class="analysis-module"><h3 class="module-title">👥 年龄段差异</h3>';
  storeDataList.forEach(d => {
    const topAge = Object.entries(d.ageStats.stats).sort((a,b) => b[1]-a[1])[0];
    if (topAge) {
      const pct = d.ageStats.total > 0 ? Math.round(topAge[1]/d.ageStats.total*100) : 0;
      textAnalysisHtml += `<p><span class="store-badge" style="background:${d.color}">${d.name}</span> 主力客群为 <strong>${topAge[0]}</strong>，占比约 <strong>${pct}%</strong></p>`;
    }
  });
  textAnalysisHtml += '</div>';

  // 风格差异
  textAnalysisHtml += '<div class="analysis-module"><h3 class="module-title">👗 穿衣风格差异</h3>';
  storeDataList.forEach(d => {
    const topStyles = Object.entries(d.styleStats.stats).sort((a,b) => b[1]-a[1]).slice(0, 2);
    const styleText = topStyles.map(([s, c]) => {
      const pct = d.styleStats.total > 0 ? Math.round(c/d.styleStats.total*100) : 0;
      return `${s}(${pct}%)`;
    }).join('、');
    textAnalysisHtml += `<p><span class="store-badge" style="background:${d.color}">${d.name}</span> 偏好风格：<strong>${styleText || '-'}</strong></p>`;
  });
  textAnalysisHtml += '</div>';

  // 品类差异
  textAnalysisHtml += '<div class="analysis-module"><h3 class="module-title">👚 穿着品类差异</h3>';
  storeDataList.forEach(d => {
    const topCats = Object.entries(d.categoryStats.stats).sort((a,b) => b[1]-a[1]).slice(0, 3);
    const catText = topCats.map(([c, n]) => {
      const pct = d.categoryStats.total > 0 ? Math.round(n/d.categoryStats.total*100) : 0;
      return `${c}(${pct}%)`;
    }).join('、');
    textAnalysisHtml += `<p><span class="store-badge" style="background:${d.color}">${d.name}</span> 热门品类：<strong>${catText || '-'}</strong></p>`;
  });
  textAnalysisHtml += '</div>';

  // 色彩差异
  textAnalysisHtml += '<div class="analysis-module"><h3 class="module-title">🎨 色彩偏好差异</h3>';
  storeDataList.forEach(d => {
    const topColors = Object.entries(d.colorStats.stats).sort((a,b) => b[1]-a[1]).slice(0, 2);
    const colorText = topColors.map(([c, n]) => {
      const pct = d.colorStats.total > 0 ? Math.round(n/d.colorStats.total*100) : 0;
      return `${c}(${pct}%)`;
    }).join('、');
    textAnalysisHtml += `<p><span class="store-badge" style="background:${d.color}">${d.name}</span> 偏好色彩：<strong>${colorText || '-'}</strong></p>`;
  });
  textAnalysisHtml += '</div>';

  // 业务建议
  textAnalysisHtml += '<div class="analysis-module"><h3 class="module-title">💡 商品企划建议</h3><ul>';
  textAnalysisHtml += '<li>针对不同门店的客群年龄结构，调整铺货的款式风格和价格带</li>';
  textAnalysisHtml += '<li>主力风格差异明显的门店，在假模穿搭和橱窗陈列上突出对应风格</li>';
  textAnalysisHtml += '<li>热门品类在对应门店加大备货深度，减少滞销品类库存</li>';
  textAnalysisHtml += '<li>色彩偏好可指导门店的主题陈列和搭配推荐方向</li>';
  textAnalysisHtml += '<li>根据各门店客群特征制定差异化的人员培训和销售话术</li>';
  textAnalysisHtml += '<li>跨门店调货时参考各门店品类偏好，提高库存周转效率</li>';
  textAnalysisHtml += '</ul></div>';
  textAnalysisHtml += '</div>';

  // 完整HTML报告
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>多门店客群差异化对比报告 - ${dateStr}</title>
<style>
  :root {
    --bg: #f8f7f4;
    --surface: #ffffff;
    --ink: #2d2a26;
    --muted: #8a8580;
    --border: #e8e4df;
    --accent: #c4956a;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    background: var(--bg);
    color: var(--ink);
    line-height: 1.7;
    padding: 2rem;
  }
  .container { max-width: 1100px; margin: 0 auto; }
  .report-header {
    background: linear-gradient(135deg, var(--surface) 0%, #f0ede8 100%);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 3rem 2rem;
    text-align: center;
    margin-bottom: 2rem;
  }
  .report-header h1 { font-size: 1.8rem; font-weight: 700; margin-bottom: 0.75rem; }
  .report-header .subtitle { color: var(--muted); font-size: 1rem; }
  .report-header .meta { margin-top: 1rem; font-size: 0.9rem; color: var(--muted); }
  .section-title {
    font-size: 1.25rem;
    font-weight: 600;
    margin: 2rem 0 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 2px solid var(--accent);
  }
  .compare-overview-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 1rem;
  }
  .compare-overview-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1.25rem;
  }
  .overview-store-name {
    font-size: 1.1rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }
  .overview-stat {
    font-size: 0.9rem;
    color: var(--muted);
    margin-bottom: 0.4rem;
  }
  .overview-stat strong { color: var(--ink); }
  .compare-table-section {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1.25rem;
    margin-bottom: 1.25rem;
  }
  .compare-chart-title {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 1rem;
  }
  .compare-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
  }
  .compare-table th, .compare-table td {
    padding: 0.65rem 0.8rem;
    text-align: left;
    border-bottom: 1px solid var(--border);
  }
  .compare-table th {
    background: #faf8f5;
    font-weight: 600;
  }
  .compare-table tr:hover { background: #faf8f5; }
  .compare-text-analysis-section {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1.5rem;
    margin-top: 1.5rem;
  }
  .analysis-module { margin-bottom: 1.25rem; }
  .module-title {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
    color: var(--ink);
  }
  .analysis-module p {
    margin-bottom: 0.5rem;
    font-size: 0.92rem;
  }
  .store-badge {
    display: inline-block;
    padding: 0.15rem 0.5rem;
    border-radius: 4px;
    font-size: 0.8rem;
    font-weight: 500;
    color: white;
    margin-right: 0.5rem;
  }
  .analysis-module ul {
    padding-left: 1.5rem;
    font-size: 0.92rem;
    line-height: 1.9;
  }
  .footer {
    text-align: center;
    margin-top: 3rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--border);
    color: var(--muted);
    font-size: 0.85rem;
  }
  @media print {
    body { padding: 0; background: white; }
    .compare-overview-card, .compare-table-section, .compare-text-analysis-section {
      break-inside: avoid;
    }
  }
</style>
</head>
<body>
<div class="container">
  <div class="report-header">
    <h1>🏬 多门店客群差异化对比分析报告</h1>
    <div class="subtitle">对比门店：${storeNames.join(' vs ')}</div>
    <div class="meta">生成时间：${now} | 总样本量：${storeDataList.reduce((sum, d) => sum + d.results.length, 0)} 张</div>
  </div>

  ${overviewHtml}

  <h2 class="section-title">数据对比详情</h2>
  ${ageTableHtml}
  ${catTableHtml}
  ${colorTableHtml}
  ${styleTableHtml}

  ${textAnalysisHtml}

  <div class="footer">
    服装消费者画像分析系统 · 多门店对比报告
  </div>
</div>
</body>
</html>`;

  // 创建并下载文件
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `多门店对比报告_${storeNames.join('-')}_${dateStr}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast('对比报告导出成功');
}

// ========== 历史档案功能 ==========
const HISTORY_KEY = 'fashion_portrait_history';

function saveToHistory(reportData) {
  let history = [];
  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    if (saved) {
      history = JSON.parse(saved);
    }
  } catch (e) {
    history = [];
  }

  const historyItem = {
    id: Date.now(),
    title: `消费者画像分析报告 - ${new Date().toLocaleDateString('zh-CN')}`,
    date: new Date().toLocaleString('zh-CN'),
    timestamp: Date.now(),
    total: reportData.total,
    success: reportData.success,
    review: reportData.review,
    failed: reportData.failed,
    results: reportData.results
  };

  // 只保存最近20份报告（不保存图片base64以节省空间，只保存统计和维度数据）
  historyItem.results = historyItem.results.map(r => ({
    id: r.id,
    name: r.name,
    status: r.status,
    dimensions: r.dimensions,
    analysisTime: r.analysisTime,
    storeId: r.storeId || 'store_default'
  }));

  history.unshift(historyItem);
  if (history.length > 20) {
    history = history.slice(0, 20);
  }

  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  renderHistoryList();
  return historyItem;
}

function getHistory() {
  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
}

function renderHistoryList() {
  const history = getHistory();
  const emptyEl = document.getElementById('history-empty');
  const listEl = document.getElementById('history-list');
  const gridEl = document.getElementById('history-grid');
  const countEl = document.getElementById('history-count');

  if (history.length === 0) {
    emptyEl.style.display = 'block';
    listEl.style.display = 'none';
    return;
  }

  emptyEl.style.display = 'none';
  listEl.style.display = 'block';
  countEl.textContent = history.length;

  gridEl.innerHTML = history.map(item => `
    <div class="history-card">
      <div class="history-card-header">
        <div class="history-card-title">${item.title}</div>
        <div class="history-card-date">${item.date}</div>
      </div>
      <div class="history-card-stats">
        <div class="history-card-stat">总计 <span class="num">${item.total}</span></div>
        <div class="history-card-stat">成功 <span class="num" style="color:var(--success)">${item.success}</span></div>
        <div class="history-card-stat">复核 <span class="num" style="color:var(--warning)">${item.review}</span></div>
      </div>
      <div class="history-card-actions">
        <button class="history-btn" onclick="viewHistoryReport(${item.id})">查看报告</button>
        <button class="history-btn" onclick="exportHistoryReport(${item.id})">导出HTML</button>
        <button class="history-btn delete" onclick="deleteHistoryItem(${item.id})">删除</button>
      </div>
    </div>
  `).join('');
}

function viewHistoryReport(id) {
  const history = getHistory();
  const item = history.find(h => h.id === id);
  if (!item) {
    showToast('历史记录不存在');
    return;
  }
  
  // 将历史数据恢复到当前会话
  analysisResults = item.results.map(r => ({
    ...r,
    dataUrl: null // 历史记录不保存图片
  }));
  
  // 切换到统计Tab
  document.querySelectorAll('.tab-nav-item').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => {
    p.classList.remove('active');
    p.style.display = 'none';
  });
  document.querySelector('[data-tab="tab-stats"]').classList.add('active');
  const statsPanel = document.getElementById('tab-stats');
  statsPanel.style.display = 'block';
  setTimeout(() => statsPanel.classList.add('active'), 10);
  
  updateStatsView();
  if (typeof initCharts === 'function') {
    setTimeout(() => initCharts(), 100);
  }
  showToast('已加载历史报告数据');
}

function exportHistoryReport(id) {
  // 复用当前的导出逻辑，将历史数据临时替换后导出
  const history = getHistory();
  const item = history.find(h => h.id === id);
  if (!item) {
    showToast('历史记录不存在');
    return;
  }
  
  const currentResults = [...analysisResults];
  analysisResults = item.results;
  exportReport();
  analysisResults = currentResults;
}

function deleteHistoryItem(id) {
  if (!confirm('确定要删除这份历史报告吗？')) return;
  
  let history = getHistory();
  history = history.filter(h => h.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  renderHistoryList();
  showToast('已删除');
}

function clearHistory() {
  if (!confirm('确定要清空所有历史记录吗？此操作不可恢复。')) return;
  localStorage.removeItem(HISTORY_KEY);
  renderHistoryList();
  showToast('已清空历史记录');
}

// ========== Toast 提示 ==========
function showToast(message) {
  // 移除已有的toast
  const existing = document.querySelector('.toast-message');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast-message';
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ========== 初始化 ==========
document.addEventListener('DOMContentLoaded', () => {
  // 初始化Mermaid
  if (typeof mermaid !== 'undefined') {
    mermaid.initialize({
      startOnLoad: true,
      theme: 'base',
      themeVariables: {
        primaryColor: '#c4956a',
        primaryTextColor: '#2d2a26',
        primaryBorderColor: '#e8e4df',
        lineColor: '#8a8580',
        secondaryColor: '#7b9e87',
        tertiaryColor: '#f8f7f4',
        fontFamily: '-apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
      }
    });
  }

  // 初始化各模块
  initTabs();
  initKeywordLibrary();
  initApiConfig();
  initImageUpload();
  initStores(); // 初始化门店管理
  renderHistoryList(); // 初始化历史记录列表

  // 默认显示第一个Tab
  document.getElementById('tab-overview').style.display = 'block';
});
