/**
 * 服装门店消费者画像分析系统 - ECharts图表初始化
 * 从真实分析结果中动态计算统计数据并渲染图表
 */

// 获取CSS变量中的颜色值
function getCSSVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// 图表实例缓存
let chartInstances = {};

// 初始化所有图表（从全局分析结果数据中读取）
function initCharts() {
  if (typeof echarts === 'undefined') {
    console.warn('ECharts未加载');
    return;
  }

  // 销毁已有实例
  Object.values(chartInstances).forEach(chart => {
    if (chart) chart.dispose();
  });
  chartInstances = {};

  // 从全局分析结果中获取数据（支持门店过滤）
  const results = (typeof getFilteredResults === 'function') ? getFilteredResults() 
    : ((typeof getAnalysisResults === 'function') ? getAnalysisResults() : []);
  if (results.length === 0) return;

  initAgeChart(results);
  initCategoryChart(results);
  initColorChart(results);
  initStyleChart(results);
  initColorSchemeChart(results);
  initBodyTypeChart(results);
  initHighlightChart(results);
  initCompletenessChart(results);

  // 监听窗口resize
  window.removeEventListener('resize', handleResize);
  window.addEventListener('resize', handleResize);
}

// 窗口resize处理
function handleResize() {
  Object.values(chartInstances).forEach(chart => {
    if (chart) chart.resize();
  });
}

// 年龄段分布 - 饼图
function initAgeChart(results) {
  const dom = document.getElementById('chart-age');
  if (!dom) return;

  const chart = echarts.init(dom);
  chartInstances.age = chart;

  // 统计年龄段分布
  const ageData = {};
  results.forEach(r => {
    if (r.status === 'success' || r.status === 'review') {
      const val = getDimensionValue(r, '年龄段');
      if (val && val !== '-') {
        ageData[val] = (ageData[val] || 0) + 1;
      }
    }
  });

  const pieData = Object.entries(ageData).map(([name, value]) => ({ name, value }));

  chart.setOption({
    animation: false,
    title: {
      text: '年龄段分布',
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: getCSSVar('--ink') || '#2d2a26'
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}张 ({d}%)'
    },
    legend: {
      orient: 'horizontal',
      bottom: 10,
      itemWidth: 12,
      itemHeight: 12,
      textStyle: {
        fontSize: 12,
        color: getCSSVar('--muted') || '#8a8580'
      }
    },
    color: [
      '#c4956a', '#7b9e87', '#d4726a', '#8a8580', '#2d2a26',
      '#e8e4df', '#a3c4bc', '#e0b896'
    ],
    series: [{
      type: 'pie',
      radius: ['40%', '65%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: {
        borderRadius: 6,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: true,
        fontSize: 12,
        color: getCSSVar('--ink') || '#2d2a26',
        formatter: '{b}\n{d}%'
      },
      labelLine: {
        length: 15,
        length2: 10,
        smooth: true
      },
      data: pieData
    }]
  });
}

// 穿着品类分布 - 横向柱状图
function initCategoryChart(results) {
  const dom = document.getElementById('chart-category');
  if (!dom) return;

  const chart = echarts.init(dom);
  chartInstances.category = chart;

  // 统计品类分布（拆分多品类 - 使用通用拆词函数）
  const categoryData = {};
  results.forEach(r => {
    if (r.status === 'success' || r.status === 'review') {
      const val = getDimensionValue(r, '穿着品类');
      const items = splitMultiValue(val);
      items.forEach(item => {
        categoryData[item] = (categoryData[item] || 0) + 1;
      });
    }
  });

  // 按数量排序
  const sortedData = Object.entries(categoryData)
    .sort((a, b) => a[1] - b[1]);

  chart.setOption({
    animation: false,
    title: {
      text: '穿着品类分布',
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: getCSSVar('--ink') || '#2d2a26'
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: '{b}: {c}次'
    },
    grid: {
      left: '3%',
      right: '12%',
      bottom: '3%',
      top: 50,
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: {
        lineStyle: { color: '#e8e4df', type: 'dashed' }
      },
      axisLabel: {
        color: getCSSVar('--muted') || '#8a8580',
        fontSize: 11
      }
    },
    yAxis: {
      type: 'category',
      data: sortedData.map(d => d[0]),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: getCSSVar('--ink') || '#2d2a26',
        fontSize: 12
      }
    },
    series: [{
      type: 'bar',
      data: sortedData.map(d => d[1]),
      barWidth: 18,
      itemStyle: {
        borderRadius: [0, 4, 4, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#c4956a' },
          { offset: 1, color: '#e0b896' }
        ])
      },
      label: {
        show: true,
        position: 'right',
        fontSize: 11,
        color: getCSSVar('--muted') || '#8a8580'
      }
    }]
  });
}

// 主色彩分布 - 饼图
function initColorChart(results) {
  const dom = document.getElementById('chart-color');
  if (!dom) return;

  const chart = echarts.init(dom);
  chartInstances.color = chart;

  // 统计色彩分布
  const colorData = {};
  results.forEach(r => {
    if (r.status === 'success' || r.status === 'review') {
      const val = getDimensionValue(r, '主色彩');
      if (val && val !== '-') {
        colorData[val] = (colorData[val] || 0) + 1;
      }
    }
  });

  const pieData = Object.entries(colorData).map(([name, value]) => ({ name, value }));

  // 色彩映射
  const colorMap = {
    '黑色': '#2d2a26',
    '白色': '#f5f0eb',
    '灰色': '#8a8580',
    '棕色': '#8b6914',
    '驼色': '#c4956a',
    '米色': '#e8dcc8',
    '红色': '#d4726a',
    '粉色': '#e8a0b4',
    '蓝色': '#6b8eb5',
    '绿色': '#7b9e87',
    '黄色': '#d4c36a',
    '紫色': '#9b7bb5',
    '橙色': '#d4956a',
    '花色': '#c4956a'
  };

  chart.setOption({
    animation: false,
    title: {
      text: '主色彩分布',
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: getCSSVar('--ink') || '#2d2a26'
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}张 ({d}%)'
    },
    legend: {
      orient: 'horizontal',
      bottom: 10,
      itemWidth: 12,
      itemHeight: 12,
      textStyle: {
        fontSize: 12,
        color: getCSSVar('--muted') || '#8a8580'
      }
    },
    color: pieData.map(d => colorMap[d.name] || '#c4956a'),
    series: [{
      type: 'pie',
      radius: ['40%', '65%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: {
        borderRadius: 6,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: {
        show: true,
        fontSize: 12,
        color: getCSSVar('--ink') || '#2d2a26',
        formatter: '{b}\n{d}%'
      },
      labelLine: {
        length: 15,
        length2: 10,
        smooth: true
      },
      data: pieData
    }]
  });
}

// 穿衣风格分布 - 柱状图
function initStyleChart(results) {
  const dom = document.getElementById('chart-style');
  if (!dom) return;

  const chart = echarts.init(dom);
  chartInstances.style = chart;

  // 统计风格分布
  const styleData = {};
  results.forEach(r => {
    if (r.status === 'success' || r.status === 'review') {
      const val = getDimensionValue(r, '穿衣风格');
      if (val && val !== '-') {
        styleData[val] = (styleData[val] || 0) + 1;
      }
    }
  });

  const sortedData = Object.entries(styleData).sort((a, b) => b[1] - a[1]);

  chart.setOption({
    animation: false,
    title: {
      text: '穿衣风格分布',
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
        color: getCSSVar('--ink') || '#2d2a26'
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: '{b}: {c}次'
    },
    grid: {
      left: '3%',
      right: '5%',
      bottom: '15%',
      top: 50,
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: sortedData.map(d => d[0]),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: getCSSVar('--ink') || '#2d2a26',
        fontSize: 11,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: {
        lineStyle: { color: '#e8e4df', type: 'dashed' }
      },
      axisLabel: {
        color: getCSSVar('--muted') || '#8a8580',
        fontSize: 11
      }
    },
    series: [{
      type: 'bar',
      data: sortedData.map(d => d[1]),
      barWidth: 28,
      itemStyle: {
        borderRadius: [4, 4, 0, 0],
        color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [
          { offset: 0, color: '#7b9e87' },
          { offset: 1, color: '#a3c4bc' }
        ])
      },
      label: {
        show: true,
        position: 'top',
        fontSize: 11,
        color: getCSSVar('--muted') || '#8a8580'
      }
    }]
  });
}

// 辅助函数：从分析结果对象中获取指定维度的值
function getDimensionValue(result, dimensionName) {
  if (!result || !result.dimensions) return '-';
  const dim = result.dimensions[dimensionName];
  if (!dim) return '-';
  return dim.value || '-';
}

// 辅助函数：拆分多选值（支持顿号、逗号、斜杠等分隔符）
function splitMultiValue(val) {
  if (!val || val === '-') return [];
  return val.split(/[、,，/]/)
    .map(v => v.trim())
    .filter(v => v && v !== '');
}

// 多选维度列表
const MULTI_SELECT_DIMENSIONS = ['穿着品类'];

// 色彩搭配分布 - 饼图
function initColorSchemeChart(results) {
  const dom = document.getElementById('chart-color-scheme');
  if (!dom) return;

  const chart = echarts.init(dom);
  chartInstances.colorScheme = chart;

  const data = {};
  results.forEach(r => {
    if (r.status === 'success' || r.status === 'review') {
      const val = getDimensionValue(r, '色彩搭配');
      if (val && val !== '-') {
        data[val] = (data[val] || 0) + 1;
      }
    }
  });

  const pieData = Object.entries(data).map(([name, value]) => ({ name, value }));

  chart.setOption({
    animation: false,
    title: {
      text: '色彩搭配分布',
      left: 'center',
      top: 10,
      textStyle: { fontSize: 16, fontWeight: 600, color: getCSSVar('--ink') || '#2d2a26' }
    },
    tooltip: { trigger: 'item', formatter: '{b}: {c}张 ({d}%)' },
    legend: {
      orient: 'horizontal', bottom: 5, itemWidth: 10, itemHeight: 10,
      textStyle: { fontSize: 10, color: getCSSVar('--muted') || '#8a8580' }
    },
    color: ['#c4956a', '#7b9e87', '#d4726a', '#8a8580', '#d4c36a', '#9b7bb5'],
    series: [{
      type: 'pie', radius: ['35%', '60%'], center: ['50%', '48%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, fontSize: 10, color: getCSSVar('--ink') || '#2d2a26', formatter: '{b}\n{d}%' },
      labelLine: { length: 10, length2: 8, smooth: true },
      data: pieData
    }]
  });
}

// 体型特征分布 - 饼图
function initBodyTypeChart(results) {
  const dom = document.getElementById('chart-body-type');
  if (!dom) return;

  const chart = echarts.init(dom);
  chartInstances.bodyType = chart;

  const data = {};
  results.forEach(r => {
    if (r.status === 'success' || r.status === 'review') {
      const val = getDimensionValue(r, '体型特征');
      if (val && val !== '-') {
        data[val] = (data[val] || 0) + 1;
      }
    }
  });

  const pieData = Object.entries(data).map(([name, value]) => ({ name, value }));

  chart.setOption({
    animation: false,
    title: {
      text: '体型特征分布',
      left: 'center', top: 10,
      textStyle: { fontSize: 16, fontWeight: 600, color: getCSSVar('--ink') || '#2d2a26' }
    },
    tooltip: { trigger: 'item', formatter: '{b}: {c}张 ({d}%)' },
    legend: {
      orient: 'horizontal', bottom: 5, itemWidth: 10, itemHeight: 10,
      textStyle: { fontSize: 10, color: getCSSVar('--muted') || '#8a8580' }
    },
    color: ['#e0b896', '#a3c4bc', '#e8a0b4', '#6b8eb5', '#d4c36a', '#9b7bb5', '#8a8580', '#d4726a'],
    series: [{
      type: 'pie', radius: ['35%', '60%'], center: ['50%', '48%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, fontSize: 10, color: getCSSVar('--ink') || '#2d2a26', formatter: '{b}\n{d}%' },
      labelLine: { length: 10, length2: 8, smooth: true },
      data: pieData
    }]
  });
}

// 视觉亮点分布 - 横向柱状图
function initHighlightChart(results) {
  const dom = document.getElementById('chart-highlight');
  if (!dom) return;

  const chart = echarts.init(dom);
  chartInstances.highlight = chart;

  const data = {};
  results.forEach(r => {
    if (r.status === 'success' || r.status === 'review') {
      const val = getDimensionValue(r, '视觉亮点');
      if (val && val !== '-') {
        data[val] = (data[val] || 0) + 1;
      }
    }
  });

  const sortedData = Object.entries(data).sort((a, b) => a[1] - b[1]);

  chart.setOption({
    animation: false,
    title: {
      text: '视觉亮点分布', left: 'center', top: 10,
      textStyle: { fontSize: 16, fontWeight: 600, color: getCSSVar('--ink') || '#2d2a26' }
    },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: '{b}: {c}次' },
    grid: { left: '3%', right: '12%', bottom: '3%', top: 50, containLabel: true },
    xAxis: {
      type: 'value', axisLine: { show: false }, axisTick: { show: false },
      splitLine: { lineStyle: { color: '#e8e4df', type: 'dashed' } },
      axisLabel: { color: getCSSVar('--muted') || '#8a8580', fontSize: 11 }
    },
    yAxis: {
      type: 'category', data: sortedData.map(d => d[0]),
      axisLine: { show: false }, axisTick: { show: false },
      axisLabel: { color: getCSSVar('--ink') || '#2d2a26', fontSize: 11 }
    },
    series: [{
      type: 'bar', data: sortedData.map(d => d[1]), barWidth: 16,
      itemStyle: {
        borderRadius: [0, 4, 4, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#d4726a' }, { offset: 1, color: '#e8a0b4' }
        ])
      },
      label: { show: true, position: 'right', fontSize: 11, color: getCSSVar('--muted') || '#8a8580' }
    }]
  });
}

// 穿搭完整度分布 - 饼图
function initCompletenessChart(results) {
  const dom = document.getElementById('chart-completeness');
  if (!dom) return;

  const chart = echarts.init(dom);
  chartInstances.completeness = chart;

  const data = {};
  results.forEach(r => {
    if (r.status === 'success' || r.status === 'review') {
      const val = getDimensionValue(r, '穿搭完整度');
      if (val && val !== '-') {
        data[val] = (data[val] || 0) + 1;
      }
    }
  });

  const pieData = Object.entries(data).map(([name, value]) => ({ name, value }));

  chart.setOption({
    animation: false,
    title: {
      text: '穿搭完整度分布', left: 'center', top: 10,
      textStyle: { fontSize: 16, fontWeight: 600, color: getCSSVar('--ink') || '#2d2a26' }
    },
    tooltip: { trigger: 'item', formatter: '{b}: {c}张 ({d}%)' },
    legend: {
      orient: 'horizontal', bottom: 5, itemWidth: 10, itemHeight: 10,
      textStyle: { fontSize: 10, color: getCSSVar('--muted') || '#8a8580' }
    },
    color: ['#7b9e87', '#c4956a', '#d4726a', '#8a8580', '#6b8eb5'],
    series: [{
      type: 'pie', radius: ['35%', '60%'], center: ['50%', '48%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, fontSize: 10, color: getCSSVar('--ink') || '#2d2a26', formatter: '{b}\n{d}%' },
      labelLine: { length: 10, length2: 8, smooth: true },
      data: pieData
    }]
  });
}
