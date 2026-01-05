// 地图初始化函数
function initMap() {
    // 创建地图实例
    var map = L.map('map', {
        center: [39.9042, 116.4074], // 初始中心点（北京）
        zoom: 4, // 初始缩放级别（中国全貌）
        minZoom: 1,
        maxZoom: 18
    });

    // 天地图密钥
    var tdtToken = 'e40e71f1f8a6a82665f1ee9381bba5ae';
    
    // 矢量底图
    var vecLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/vec_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=vec&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });
    
    // 矢量注记
    var cvaLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/cva_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cva&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });
    
    // 影像底图
    var imgLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });
    
    // 影像注记
    var ciaLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });
    
    // 地形底图
    var terLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/ter_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ter&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });
    
    // 地形注记
    var ctaLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/cta_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cta&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });

    // 添加初始图层
    vecLayer.addTo(map);
    cvaLayer.addTo(map);

    // 创建图层控制
    var baseLayers = {
        '矢量底图': L.layerGroup([vecLayer, cvaLayer]),
        '影像底图': L.layerGroup([imgLayer, ciaLayer]),
        '地形底图': L.layerGroup([terLayer, ctaLayer])
    };

    // 添加图层控制到地图
    L.control.layers(baseLayers).addTo(map);

    // 添加比例尺控件
    L.control.scale().addTo(map);

    // 加载并显示地点数据
    function loadAndDisplayLocations() {
        // 使用fetch API加载JSON数据
        fetch('./data/locations.json')
            .then(response => response.json())
            .then(data => {
                // 提取所有地点的坐标用于绘制环线
                var coordinates = data.locations.map(location => location.coordinates);
                
                // 将第一个地点的坐标添加到末尾，形成闭合环线
                if (coordinates.length > 0) {
                    coordinates.push(coordinates[0]);
                }
                
                // 绘制环线
                var routeLine = L.polyline(coordinates, {
                    color: '#ff0000',       // 线的颜色
                    weight: 3,               // 线的宽度
                    opacity: 0.8,            // 线的透明度
                    lineCap: 'round',        // 线的端点样式
                    lineJoin: 'round'        // 线的连接点样式
                }).addTo(map);
                
                // 遍历所有地点
                data.locations.forEach(location => {
                    // 创建自定义弹窗内容
                    var popupContent = `
                        <div class="location-popup">
                            <h3>${location.name}</h3>
                            <p><strong>省份:</strong> ${location.province}</p>
                            <p><strong>海拔:</strong> ${location.elevation} 米</p>
                            <h4>旅行攻略</h4>
                            <p>${location.travelGuide}</p>
                            
                            <h4>美食推荐</h4>
                            <ul>
                                ${location.foodRecommendations.map(food => 
                                    `<li><strong>${food.name}:</strong> ${food.description}</li>`
                                ).join('')}
                            </ul>
                            
                            <h4>必打卡点</h4>
                            <ul>
                                ${location.mustVisit.map(spot => 
                                    `<li><strong>${spot.name}:</strong> ${spot.description}</li>`
                                ).join('')}
                            </ul>
                        </div>
                    `;

                    // 创建自定义HTML标记，将小圆圈和名称组合成一个可点击的整体
                    var customIcon = L.divIcon({
                        className: 'custom-location-marker',
                        html: `
                            <div class="marker-container">
                                <div class="marker-circle"></div>
                                <div class="marker-label">${location.name}</div>
                            </div>
                        `,
                        iconSize: [100, 30],  // 调整整体尺寸，适应横向文字
                        iconAnchor: [10, 15]   // 调整锚点位置，使圆圈对准坐标
                    });

                    // 创建标记
                    var marker = L.marker(location.coordinates, {
                        icon: customIcon
                    })
                    .addTo(map)
                    .bindPopup(popupContent, {
                        maxWidth: 400,
                        minWidth: 300
                    });
                });
            })
            .catch(error => {
                console.error('加载地点数据失败:', error);
            });
    }

    // 调用函数加载地点数据
    loadAndDisplayLocations();

    return map;
}

// 页面加载完成后初始化地图
window.onload = function() {
    initMap();
};

// 模拟行程功能实现
function initSimulation(map, locations) {
    // 保存全局变量
    let carMarker = null;
    let animationInterval = null;
    let currentIndex = 0;
    let routeCoordinates = [];
    let direction = 'clockwise';
    let speed = 1;
    let currentPathIndex = 0;
    let pathCoordinates = [];
    
    // 加载起点选择下拉菜单
    function loadStartLocations() {
        const select = document.getElementById('start-location');
        select.innerHTML = '';
        locations.forEach((location, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = location.name;
            select.appendChild(option);
        });
    }
    
    // 创建逼真的SUV汽车图标（使用SVG）
    function createCarIcon() {
        return L.divIcon({
            className: 'car-marker',
            html: `<svg width="32" height="24" viewBox="0 0 32 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <!-- 车身 -->
                <rect x="2" y="8" width="28" height="10" rx="2" fill="#3498db" stroke="#2980b9" stroke-width="1"/>
                
                <!-- 车顶 -->
                <polygon points="6,8 8,4 24,4 26,8" fill="#2980b9" stroke="#1f618d" stroke-width="1"/>
                
                <!-- 车窗 -->
                <polygon points="9,5 23,5 25,8 7,8" fill="#d6eaf8" stroke="#aed6f1" stroke-width="1"/>
                
                <!-- 车轮 -->
                <circle cx="8" cy="19" r="4" fill="#333" stroke="#222" stroke-width="1"/>
                <circle cx="24" cy="19" r="4" fill="#333" stroke="#222" stroke-width="1"/>
                <circle cx="8" cy="19" r="1.5" fill="#555"/>
                <circle cx="24" cy="19" r="1.5" fill="#555"/>
                
                <!-- 车灯 -->
                <circle cx="3" cy="12" r="1.5" fill="#f1c40f"/>
                <circle cx="29" cy="12" r="1.5" fill="#f1c40f"/>
            </svg>`,
            iconSize: [32, 24],
            iconAnchor: [16, 22]
        });
    }
    
    // 计算两点之间的距离
    function calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371e3; // 地球半径（米）
        const φ1 = lat1 * Math.PI/180;
        const φ2 = lat2 * Math.PI/180;
        const Δφ = (lat2-lat1) * Math.PI/180;
        const Δλ = (lon2-lon1) * Math.PI/180;
        
        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                Math.cos(φ1) * Math.cos(φ2) *
                Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        
        return R * c; // 距离（米）
    }
    
    // 生成路径坐标点
    function generatePathCoordinates(start, end, steps = 100) {
        const path = [];
        const latStep = (end[0] - start[0]) / steps;
        const lngStep = (end[1] - start[1]) / steps;
        
        for (let i = 0; i <= steps; i++) {
            path.push([
                start[0] + latStep * i,
                start[1] + lngStep * i
            ]);
        }
        return path;
    }
    
    // 开始模拟行程
    function startSimulation() {
        // 停止当前动画
        stopSimulation();
        
        // 获取起点和方向
        const startIndex = parseInt(document.getElementById('start-location').value);
        direction = document.querySelector('input[name="direction"]:checked').value;
        speed = parseInt(document.getElementById('speed').value);
        
        currentIndex = startIndex;
        
        // 设置合适的地图缩放级别，调小比例
        map.setView(locations[currentIndex].coordinates, 8);
        
        // 创建SUV汽车标记
        if (!carMarker) {
            carMarker = L.marker(locations[currentIndex].coordinates, {
                icon: createCarIcon()
            }).addTo(map);
        } else {
            carMarker.setLatLng(locations[currentIndex].coordinates);
            carMarker.addTo(map);
        }
        
        // 计算路径坐标
        routeCoordinates = locations.map(location => location.coordinates);
        
        // 开始动画
        animateCar();
    }
    
    // 停止模拟行程
    function stopSimulation() {
        if (animationInterval) {
            cancelAnimationFrame(animationInterval);
            animationInterval = null;
        }
    }
    
    // 重置模拟行程
    function resetSimulation() {
        stopSimulation();
        if (carMarker) {
            map.removeLayer(carMarker);
            carMarker = null;
        }
        currentIndex = 0;
        currentPathIndex = 0;
        pathCoordinates = [];
    }
    
    // 汽车动画
    function animateCar() {
        // 如果当前路径坐标为空，生成新的路径
        if (pathCoordinates.length === 0 || currentPathIndex >= pathCoordinates.length) {
            let nextIndex;
            if (direction === 'clockwise') {
                nextIndex = (currentIndex + 1) % locations.length;
            } else {
                nextIndex = (currentIndex - 1 + locations.length) % locations.length;
            }
            
            // 生成当前点到下一个点的路径
            pathCoordinates = generatePathCoordinates(
                locations[currentIndex].coordinates,
                locations[nextIndex].coordinates
            );
            currentPathIndex = 0;
            currentIndex = nextIndex;
        }
        
        // 移动SUV汽车
        if (currentPathIndex < pathCoordinates.length) {
            const currentPos = pathCoordinates[currentPathIndex];
            carMarker.setLatLng(currentPos);
            
            // 将地图中心移动到汽车位置，使用更平滑的动画
            map.panTo(currentPos, { animate: true, duration: 0.05 });
            
            currentPathIndex++;
        }
        
        // 使用requestAnimationFrame实现更流畅的动画
        animationInterval = requestAnimationFrame(animateCar);
    }
    
    // 绑定事件监听器
    function bindEventListeners() {
        // 开始按钮
        document.getElementById('start-btn').addEventListener('click', startSimulation);
        
        // 停止按钮
        document.getElementById('stop-btn').addEventListener('click', stopSimulation);
        
        // 重置按钮
        document.getElementById('reset-btn').addEventListener('click', resetSimulation);
        
        // 速度调节
        const speedInput = document.getElementById('speed');
        const speedValue = document.getElementById('speed-value');
        speedInput.addEventListener('input', function() {
            speed = parseInt(this.value);
            speedValue.textContent = speed;
        });
    }
    
    // 初始化
    loadStartLocations();
    bindEventListeners();
}

// 修改loadAndDisplayLocations函数，添加模拟行程初始化
function loadAndDisplayLocations(map) {
    // 使用fetch API加载JSON数据
    fetch('./data/locations.json')
        .then(response => response.json())
        .then(data => {
            // 提取所有地点的坐标用于绘制环线
            var coordinates = data.locations.map(location => location.coordinates);
            
            // 将第一个地点的坐标添加到末尾，形成闭合环线
            if (coordinates.length > 0) {
                coordinates.push(coordinates[0]);
            }
            
            // 绘制环线
            var routeLine = L.polyline(coordinates, {
                color: '#ff0000',       // 线的颜色
                weight: 3,               // 线的宽度
                opacity: 0.8,            // 线的透明度
                lineCap: 'round',        // 线的端点样式
                lineJoin: 'round'        // 线的连接点样式
            }).addTo(map);
            
            // 遍历所有地点
            data.locations.forEach(location => {
                // 创建自定义弹窗内容
                var popupContent = `
                    <div class="location-popup">
                        <h3>${location.name}</h3>
                        <p><strong>省份:</strong> ${location.province}</p>
                        <p><strong>海拔:</strong> ${location.elevation} 米</p>
                        <h4>旅行攻略</h4>
                        <p>${location.travelGuide}</p>
                        
                        <h4>美食推荐</h4>
                        <ul>
                            ${location.foodRecommendations.map(food => 
                                `<li><strong>${food.name}:</strong> ${food.description}</li>`
                            ).join('')}
                        </ul>
                        
                        <h4>必打卡点</h4>
                        <ul>
                            ${location.mustVisit.map(spot => 
                                `<li><strong>${spot.name}:</strong> ${spot.description}</li>`
                            ).join('')}
                        </ul>
                    </div>
                `;

                // 创建自定义HTML标记，将小圆圈和名称组合成一个可点击的整体
                var customIcon = L.divIcon({
                    className: 'custom-location-marker',
                    html: `
                        <div class="marker-container">
                            <div class="marker-circle"></div>
                            <div class="marker-label">${location.name}</div>
                        </div>
                    `,
                    iconSize: [100, 30],  // 调整整体尺寸，适应横向文字
                    iconAnchor: [10, 15]   // 调整锚点位置，使圆圈对准坐标
                });

                // 创建标记
                var marker = L.marker(location.coordinates, {
                    icon: customIcon
                })
                .addTo(map)
                .bindPopup(popupContent, {
                    maxWidth: 400,
                    minWidth: 300
                });
            });
            
            // 初始化模拟行程功能
            initSimulation(map, data.locations);
        })
        .catch(error => {
            console.error('加载地点数据失败:', error);
        });
}

// 修改initMap函数，调用loadAndDisplayLocations并传入map参数
function initMap() {
    // 创建地图实例
    var map = L.map('map', {
        center: [39.9042, 116.4074], // 初始中心点（北京）
        zoom: 4, // 初始缩放级别（中国全貌）
        minZoom: 1,
        maxZoom: 18
    });

    // 天地图密钥
    var tdtToken = 'e40e71f1f8a6a82665f1ee9381bba5ae';
    
    // 矢量底图
    var vecLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/vec_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=vec&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });
    
    // 矢量注记
    var cvaLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/cva_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cva&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });
    
    // 影像底图
    var imgLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });
    
    // 影像注记
    var ciaLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });
    
    // 地形底图
    var terLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/ter_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ter&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });
    
    // 地形注记
    var ctaLayer = L.tileLayer('https://t{s}.tianditu.gov.cn/cta_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cta&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILECOL={x}&TILEROW={y}&TILEMATRIX={z}&tk=' + tdtToken, {
        subdomains: ['0', '1', '2', '3', '4', '5', '6', '7'],
        attribution: '© 天地图 GS(2022)3134号 - 甲测资字1100471'
    });

    // 添加初始图层
    vecLayer.addTo(map);
    cvaLayer.addTo(map);

    // 创建图层控制
    var baseLayers = {
        '矢量底图': L.layerGroup([vecLayer, cvaLayer]),
        '影像底图': L.layerGroup([imgLayer, ciaLayer]),
        '地形底图': L.layerGroup([terLayer, ctaLayer])
    };

    // 添加图层控制到地图
    L.control.layers(baseLayers).addTo(map);

    // 添加比例尺控件
    L.control.scale().addTo(map);

    // 调用函数加载地点数据，传入map参数
    loadAndDisplayLocations(map);

    return map;
}