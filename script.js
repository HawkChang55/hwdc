// 模擬數據
const applianceData = {
    'air-conditioner': { name: '冷氣', status: true, power: 380 },
    'light': { name: '燈', status: true, power: 60 },
    'tv': { name: '電視', status: false, power: 120 },
    'fridge': { name: '冰箱', status: true, power: 450 }
};

const weeklyUsage = [50, 60, 55, 70, 65, 80, 75]; // 本週用電量
const monthlyUsage = [1500, 1600, 1550, 1700, 1650, 1800, 1750]; // 本月用電量
const hourlyUsage = [20, 25, 22, 30, 45, 55, 65, 75, 85, 90, 95, 100, 105, 110, 115, 120, 110, 100, 90, 85, 70, 60, 45, 35]; // 一天中的用電量

let isWeekly = true;
let currentUsageChart = null;
let currentHourlyChart = null;

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    initializeCharts();
    initializeEventListeners();
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
    updateStats();
});

// 更新當前時間
function updateCurrentTime() {
    const now = new Date();
    const timeStr = now.toLocaleString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    document.getElementById('current-time').textContent = timeStr;
}

// 初始化圖表
function initializeCharts() {
    // 設置 Highcharts 深色主題
    Highcharts.setOptions({
        chart: {
            backgroundColor: 'transparent',
            style: {
                fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
            }
        },
        colors: ['#00d4ff', '#00ff00', '#ffaa00', '#ff6b6b', '#c084fc'],
        title: {
            style: {
                color: '#ffffff',
                fontSize: '18px'
            }
        },
        subtitle: {
            style: {
                color: '#aaaaaa'
            }
        },
        legend: {
            itemStyle: {
                color: '#ffffff'
            }
        },
        xAxis: {
            labels: {
                style: {
                    color: '#aaaaaa'
                }
            },
            title: {
                style: {
                    color: '#aaaaaa'
                }
            },
            gridLineColor: 'rgba(255, 255, 255, 0.1)'
        },
        yAxis: {
            labels: {
                style: {
                    color: '#aaaaaa'
                }
            },
            title: {
                style: {
                    color: '#aaaaaa'
                }
            },
            gridLineColor: 'rgba(255, 255, 255, 0.1)'
        },
        tooltip: {
            backgroundColor: 'rgba(26, 31, 58, 0.9)',
            borderColor: 'rgba(0, 212, 255, 0.5)',
            style: {
                color: '#ffffff'
            }
        }
    });

    renderUsageChart();
    renderHourlyChart();
}

// 渲染用電量圖表
function renderUsageChart() {
    const data = isWeekly ? weeklyUsage : monthlyUsage;
    const categories = isWeekly 
        ? ['週一', '週二', '週三', '週四', '週五', '週六', '週日']
        : ['第一週', '第二週', '第三週', '第四週', '第五週', '第六週', '第七週'];

    if (currentUsageChart) {
        currentUsageChart.destroy();
    }

    currentUsageChart = Highcharts.chart('usage-chart', {
        chart: {
            type: 'area',
            height: 250,
            margin: [40, 20, 30, 50]
        },
        title: {
            text: null
        },
        plotArea: {
            borderColor: 'rgba(255, 255, 255, 0.1)'
        },
        xAxis: {
            categories: categories,
            lineColor: 'rgba(255, 255, 255, 0.2)',
            tickColor: 'rgba(255, 255, 255, 0.2)'
        },
        yAxis: {
            title: {
                text: '用電量 (kWh)'
            },
            lineColor: 'rgba(255, 255, 255, 0.2)',
            tickColor: 'rgba(255, 255, 255, 0.2)'
        },
        plotOptions: {
            area: {
                fillOpacity: 0.2,
                lineWidth: 2
            },
            series: {
                pointStart: 0
            }
        },
        series: [{
            name: isWeekly ? '本週用電量' : '本月用電量',
            data: data,
            color: '#00d4ff'
        }],
        credits: { enabled: false },
        exporting: { enabled: false }
    });
}

// 渲染每小時用電量圖表
function renderHourlyChart() {
    const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);

    if (currentHourlyChart) {
        currentHourlyChart.destroy();
    }

    currentHourlyChart = Highcharts.chart('hourly-chart', {
        chart: {
            type: 'column',
            height: 250,
            margin: [40, 20, 30, 50]
        },
        title: {
            text: null
        },
        xAxis: {
            categories: hours,
            lineColor: 'rgba(255, 255, 255, 0.2)',
            tickColor: 'rgba(255, 255, 255, 0.2)',
            labels: {
                step: 3
            }
        },
        yAxis: {
            title: {
                text: '用電量 (kWh)'
            },
            lineColor: 'rgba(255, 255, 255, 0.2)',
            tickColor: 'rgba(255, 255, 255, 0.2)'
        },
        plotOptions: {
            column: {
                colorByPoint: false,
                borderRadius: 2
            }
        },
        series: [{
            name: '用電量',
            data: hourlyUsage,
            color: '#00ff00'
        }],
        credits: { enabled: false },
        exporting: { enabled: false }
    });

    // 查找最高用電時段
    const maxIndex = hourlyUsage.indexOf(Math.max(...hourlyUsage));
    const maxTime = `${maxIndex}:00 - ${maxIndex + 1}:00`;
    document.getElementById('peak-time').textContent = maxTime;
}

// 初始化事件監聽
function initializeEventListeners() {
    // 用電量切換按鈕
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            isWeekly = btn.dataset.type === 'week';
            renderUsageChart();
            updateStats();
        });
    });

    // 家電切換
    document.querySelectorAll('.appliance-toggle').forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    });
}

// 切換家電狀態
function toggleAppliance(element) {
    const applianceId = element.dataset.appliance;
    applianceData[applianceId].status = !applianceData[applianceId].status;
    
    const textElement = element.querySelector('.toggle-text');
    textElement.textContent = applianceData[applianceId].status ? '開啟' : '關閉';
    
    // 更新 CSS 類名以改變開關樣式
    const applianceItem = element.closest('.appliance-item');
    if (applianceData[applianceId].status) {
        applianceItem.classList.add('active');
    } else {
        applianceItem.classList.remove('active');
    }
    
    updateStats();
}

// 更新統計數據
function updateStats() {
    const data = isWeekly ? weeklyUsage : monthlyUsage;
    const avg = (data.reduce((a, b) => a + b, 0) / data.length).toFixed(2);
    const max = Math.max(...data);
    const min = Math.min(...data);

    document.getElementById('avg-usage').textContent = `${avg} kWh`;
    document.getElementById('max-usage').textContent = `${max} kWh`;
    document.getElementById('min-usage').textContent = `${min} kWh`;

    // 更新家電耗電量排名
    updateApplianceRanking();
}

// 更新家電耗電量排名
function updateApplianceRanking() {
    // 只考慮開啟的家電
    const activeAppliances = Object.entries(applianceData)
        .filter(([_, data]) => data.status)
        .map(([id, data]) => ({
            name: data.name,
            power: data.power
        }))
        .sort((a, b) => b.power - a.power);

    // 添加所有家電（即使已關閉）以確保至少有3個排名
    const allAppliances = Object.entries(applianceData)
        .map(([_, data]) => ({
            name: data.name,
            power: data.power
        }))
        .sort((a, b) => b.power - a.power);

    for (let i = 0; i < 3; i++) {
        const nameElement = document.getElementById(`rank-${i + 1}-name`);
        const valueElement = document.getElementById(`rank-${i + 1}-value`);
        
        if (allAppliances[i]) {
            nameElement.textContent = allAppliances[i].name;
            valueElement.textContent = `${allAppliances[i].power}W`;
        }
    }
}

// 頁面加載完成後初始化開關樣式
window.addEventListener('load', () => {
    document.querySelectorAll('.appliance-item').forEach(item => {
        const toggle = item.querySelector('.appliance-toggle');
        const text = toggle.querySelector('.toggle-text');
        if (text.textContent.trim() === '開啟') {
            item.classList.add('active');
        }
    });
});