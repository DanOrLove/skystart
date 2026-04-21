/**
 * ============================================
 * КЛАСС ОТРИСОВКИ КАРТЫ ЗВЕЗДНОГО НЕБА
 * ============================================
 * Этот модуль отвечает за визуализацию звездной карты
 * на HTML5 Canvas
 */

// ============================================================================
// КОНФИГУРАЦИЯ ОТРИСОВКИ
// ============================================================================

const RENDER_CONFIG = {
    // Размеры холста
    canvasWidth: 800,
    canvasHeight: 800,
    
    // Цвета
    backgroundColor: '#0a0a1a',
    starColor: '#ffffff',
    constellationColor: 'rgba(255, 255, 255, 0.3)',
    gridColor: 'rgba(100, 100, 255, 0.1)',
    textColor: '#ffffff',
    
    // Параметры отображения
    minMagnitude: 5.0,  // Максимальная видимая величина звезды
    maxStarRadius: 4,   // Максимальный радиус звезды
    minStarRadius: 1,   // Минимальный радиус звезды
    fieldOfView: 180,   // Поле зрения в градусах (вся небесная сфера)
    
    // Отступы
    margin: 50
};

// ============================================================================
// КЛАСС STAR MAP RENDERER
// ============================================================================

/**
 * Класс для отрисовки карты звездного неба
 */
class StarMapRenderer {
    /**
     * Конструктор
     * @param {HTMLCanvasElement} canvas - Элемент canvas для отрисовки
     */
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // Настройка размеров canvas
        this.canvas.width = RENDER_CONFIG.canvasWidth;
        this.canvas.height = RENDER_CONFIG.canvasHeight;
        
        // Центр карты
        this.centerX = RENDER_CONFIG.canvasWidth / 2;
        this.centerY = RENDER_CONFIG.canvasHeight / 2;
        this.radius = Math.min(this.centerX, this.centerY) - RENDER_CONFIG.margin;
        
        // Состояние отображения
        this.showConstellations = true;
        this.showGrid = false;
        this.rotationAngle = 0;
        
        // Астрономический калькулятор (будет установлен извне)
        this.astroCalculator = null;
        
        // Данные для отрисовки
        this.stars = [];
        this.visibleStars = [];
    }
    
    /**
     * Установка астрономического калькулятора
     * @param {AstronomyCalculator} calculator
     */
    setAstronomyCalculator(calculator) {
        this.astroCalculator = calculator;
    }
    
    /**
     * Основная функция отрисовки карты
     * @param {Date} date - Дата и время наблюдения
     */
    render(date) {
        if (!this.astroCalculator) {
            console.error('Астрономический калькулятор не установлен');
            return;
        }
        
        // Очистка холста
        this.clearCanvas();
        
        // Расчет местного звездного времени
        const lst = this.astroCalculator.calculateLocalSiderealTime(date);
        
        // Получение каталога звезд из Hipparcos
        const starCatalog = getStarCatalog();
        
        // Преобразование координат звезд и фильтрация видимых
        this.visibleStars = [];
        for (let i = 0; i < starCatalog.length; i++) {
            const star = starCatalog[i];
            
            // Преобразование экваториальных координат в горизонтальные
            const horizontal = this.astroCalculator.equatorialToHorizontal(
                star.ra, star.dec, lst
            );
            
            // Проверка видимости
            if (this.astroCalculator.isStarVisible(horizontal.altitude)) {
                this.visibleStars.push({
                    ...star,
                    azimuth: horizontal.azimuth,
                    altitude: horizontal.altitude,
                    index: i
                });
            }
        }
        
        // Отрисовка элементов карты
        this.drawBackground();
        
        if (this.showGrid) {
            this.drawCoordinateGrid();
        }
        
        this.drawHorizon();
        
        if (this.showConstellations) {
            this.drawConstellations();
        }
        
        this.drawStars();
        this.drawCompassRose();
        this.drawInfoText(date, lst);
    }
    
    /**
     * Очистка холста
     */
    clearCanvas() {
        this.ctx.fillStyle = RENDER_CONFIG.backgroundColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    /**
     * Отрисовка фона с градиентом
     */
    drawBackground() {
        const gradient = this.ctx.createRadialGradient(
            this.centerX, this.centerY, 0,
            this.centerX, this.centerY, this.radius
        );
        gradient.addColorStop(0, '#1a1a3e');
        gradient.addColorStop(0.5, '#0f0f2e');
        gradient.addColorStop(1, '#0a0a1a');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    /**
     * Отрисовка горизонта
     */
    drawHorizon() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius, 0, Math.PI * 2);
        this.ctx.stroke();
    }
    
    /**
     * Отрисовка координатной сетки
     */
    drawCoordinateGrid() {
        this.ctx.strokeStyle = RENDER_CONFIG.gridColor;
        this.ctx.lineWidth = 1;
        
        // Концентрические круги (альмукантараты)
        const numCircles = 4;
        for (let i = 1; i <= numCircles; i++) {
            const r = (this.radius / numCircles) * i;
            this.ctx.beginPath();
            this.ctx.arc(this.centerX, this.centerY, r, 0, Math.PI * 2);
            this.ctx.stroke();
        }
        
        // Радиальные линии (азимуты)
        const numLines = 8;
        for (let i = 0; i < numLines; i++) {
            const angle = (i * 2 * Math.PI / numLines) + this.toRadians(this.rotationAngle);
            const x = this.centerX + this.radius * Math.cos(angle);
            const y = this.centerY + this.radius * Math.sin(angle);
            
            this.ctx.beginPath();
            this.ctx.moveTo(this.centerX, this.centerY);
            this.ctx.lineTo(x, y);
            this.ctx.stroke();
        }
    }
    
    /**
     * Отрисовка звезд
     */
    drawStars() {
        for (const star of this.visibleStars) {
            // Преобразование полярных координат в декартовы
            const pos = this.sphericalToCartesian(star.azimuth, star.altitude);
            
            // Расчет размера звезды на основе видимой величины
            const starRadius = this.calculateStarRadius(star.magnitude);
            
            // Отрисовка звезды
            this.drawStar(pos.x, pos.y, starRadius, star.magnitude);
        }
    }
    
    /**
     * Отрисовка отдельной звезды
     * @param {number} x - Координата X
     * @param {number} y - Координата Y
     * @param {number} radius - Радиус звезды
     * @param {number} magnitude - Видимая величина
     */
    drawStar(x, y, radius, magnitude) {
        // Создание градиента для звезды
        const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, radius * 2);
        
        // Цвет зависит от величины (более яркие звезды более белые)
        if (magnitude < 0) {
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(0.5, 'rgba(200, 200, 255, 0.8)');
            gradient.addColorStop(1, 'rgba(100, 100, 255, 0)');
        } else {
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius * 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Яркое ядро звезды
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius * 0.5, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    /**
     * Отрисовка созвездий
     * Использует новую структуру данных с HIP номерами звезд
     */
    drawConstellations() {
        const connections = getConstellationConnections();
        
        this.ctx.strokeStyle = RENDER_CONFIG.constellationColor;
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        
        // Проход по всем созвездиям
        for (const [constellationName, data] of Object.entries(connections)) {
            // Получаем звезды этого созвездия
            const constellationStars = data.stars.map(hip => 
                this.visibleStars.find(s => s.hip === hip)
            ).filter(star => star !== undefined);
            
            // Рисуем линии между звездами
            for (const [idx1, idx2] of data.lines) {
                const star1 = constellationStars[idx1];
                const star2 = constellationStars[idx2];
                
                if (star1 && star2) {
                    const pos1 = this.sphericalToCartesian(star1.azimuth, star1.altitude);
                    const pos2 = this.sphericalToCartesian(star2.azimuth, star2.altitude);
                    
                    this.ctx.beginPath();
                    this.ctx.moveTo(pos1.x, pos1.y);
                    this.ctx.lineTo(pos2.x, pos2.y);
                    this.ctx.stroke();
                }
            }
            
            // Подписываем созвездие
            if (constellationStars.length > 0) {
                const centerStar = constellationStars[Math.floor(constellationStars.length / 2)];
                const pos = this.sphericalToCartesian(centerStar.azimuth, centerStar.altitude);
                
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                this.ctx.font = '12px "Golos Text", sans-serif';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(constellationName, pos.x, pos.y - 15);
            }
        }
        
        this.ctx.setLineDash([]);
    }
    
    /**
     * Отрисовка компаса
     */
    drawCompassRose() {
        const compassRadius = this.radius + 30;
        const directions = [
            { label: 'N', angle: -Math.PI / 2 },
            { label: 'E', angle: 0 },
            { label: 'S', angle: Math.PI / 2 },
            { label: 'W', angle: Math.PI }
        ];
        
        this.ctx.fillStyle = RENDER_CONFIG.textColor;
        this.ctx.font = 'bold 16px "Golos Text", sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        for (const dir of directions) {
            const angle = dir.angle + this.toRadians(this.rotationAngle);
            const x = this.centerX + compassRadius * Math.cos(angle);
            const y = this.centerY + compassRadius * Math.sin(angle);
            
            this.ctx.fillText(dir.label, x, y);
        }
    }
    
    /**
     * Отрисовка информационной надписи
     * @param {Date} date - Дата наблюдения
     * @param {number} lst - Местное звездное время
     */
    drawInfoText(date, lst) {
        this.ctx.fillStyle = RENDER_CONFIG.textColor;
        this.ctx.font = '14px "Golos Text", sans-serif';
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'top';
        
        const infoY = this.canvas.height - RENDER_CONFIG.margin - 20;
        
        // Форматирование даты
        const dateStr = date.toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
        
        const timeStr = date.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        this.ctx.fillText(`Дата: ${dateStr}`, RENDER_CONFIG.margin, infoY);
        this.ctx.fillText(`Время: ${timeStr}`, RENDER_CONFIG.margin, infoY + 20);
        this.ctx.fillText(`Звездное время: ${lst.toFixed(1)}°`, RENDER_CONFIG.margin, infoY + 40);
    }
    
    /**
     * Преобразование сферических координат в декартовы
     * @param {number} azimuth - Азимут в градусах
     * @param {number} altitude - Высота в градусах
     * @returns {Object} Объект с координатами x, y
     */
    sphericalToCartesian(azimuth, altitude) {
        // Применение вращения карты
        const adjustedAzimuth = azimuth + this.rotationAngle;
        
        // Преобразование в радианы
        const azRad = this.toRadians(adjustedAzimuth);
        const altRad = this.toRadians(altitude);
        
        // Проекция на плоскость (стереографическая проекция)
        const distanceFromCenter = this.radius * (90 - altitude) / 90;
        
        const x = this.centerX + distanceFromCenter * Math.cos(azRad);
        const y = this.centerY + distanceFromCenter * Math.sin(azRad);
        
        return { x, y };
    }
    
    /**
     * Расчет радиуса звезды на основе видимой величины
     * @param {number} magnitude - Видимая величина
     * @returns {number} Радиус звезды
     */
    calculateStarRadius(magnitude) {
        // Более яркие звезды (меньшая величина) имеют больший радиус
        const normalizedMag = Math.max(-2, Math.min(6, magnitude));
        const factor = (6 - normalizedMag) / 8;
        
        return RENDER_CONFIG.minStarRadius + 
               factor * (RENDER_CONFIG.maxStarRadius - RENDER_CONFIG.minStarRadius);
    }
    
    /**
     * Преобразование градусов в радианы
     */
    toRadians(degrees) {
        return degrees * Math.PI / 180;
    }
    
    /**
     * Переключение отображения созвездий
     */
    toggleConstellations() {
        this.showConstellations = !this.showConstellations;
    }
    
    /**
     * Переключение отображения сетки
     */
    toggleGrid() {
        this.showGrid = !this.showGrid;
    }
    
    /**
     * Вращение карты
     * @param {number} angle - Угол вращения в градусах
     */
    rotate(angle) {
        this.rotationAngle = (this.rotationAngle + angle) % 360;
    }
}

// ============================================================================
// ЭКСПОРТ ФАБРИЧНОЙ ФУНКЦИИ
// ============================================================================

/**
 * Создание экземпляра рендерера
 * @param {HTMLCanvasElement} canvas
 * @returns {StarMapRenderer}
 */
function createStarMapRenderer(canvas) {
    return new StarMapRenderer(canvas);
}
