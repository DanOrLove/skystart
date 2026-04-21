/**
 * ============================================
 * АСТРОНОМИЧЕСКИЕ ФУНКЦИИ
 * ============================================
 * Этот модуль содержит функции для расчета положения
 * звезд и созвездий на небесной сфере
 */

// ============================================================================
// КОНСТАНТЫ И БАЗОВЫЕ ДАННЫЕ
// ============================================================================

/**
 * Каталог ярких звезд с их координатами
 * Данные включают: название, прямое восхождение (RA), склонение (Dec), видимую величину
 */
const STAR_CATALOG = [
    // Полярная звезда
    { name: "Полярная", ra: 37.95, dec: 89.26, magnitude: 2.0 },
    
    // Созвездие Большой Медведицы
    { name: "Дубхе", ra: 165.93, dec: 61.76, magnitude: 1.8 },
    { name: "Мерак", ra: 165.47, dec: 56.38, magnitude: 2.4 },
    { name: "Фекда", ra: 179.90, dec: 53.70, magnitude: 2.4 },
    { name: "Мегрец", ra: 183.78, dec: 57.03, magnitude: 3.3 },
    { name: "Алиот", ra: 192.60, dec: 55.96, magnitude: 1.8 },
    { name: "Мицар", ra: 197.71, dec: 54.92, magnitude: 2.2 },
    { name: "Алькаид", ra: 206.77, dec: 49.31, magnitude: 1.9 },
    
    // Созвездие Кассиопеи
    { name: "Шедар", ra: 10.38, dec: 56.54, magnitude: 2.2 },
    { name: "Каф", ra: 34.47, dec: 59.15, magnitude: 2.3 },
    { name: "Гамма Кас", ra: 16.29, dec: 60.72, magnitude: 2.5 },
    { name: "Рукбах", ra: 35.32, dec: 63.67, magnitude: 2.7 },
    { name: "Сegin", ra: 20.07, dec: 63.40, magnitude: 3.4 },
    
    // Созвездие Ориона
    { name: "Бетельгейзе", ra: 88.79, dec: 7.41, magnitude: 0.5 },
    { name: "Ригель", ra: 78.63, dec: -8.20, magnitude: 0.1 },
    { name: "Беллатрикс", ra: 81.28, dec: 6.35, magnitude: 1.6 },
    { name: "Саиф", ra: 83.00, dec: -0.30, magnitude: 2.1 },
    { name: "Альнитак", ra: 85.19, dec: -1.94, magnitude: 1.9 },
    { name: "Альнилам", ra: 84.05, dec: -1.20, magnitude: 1.7 },
    { name: "Минтака", ra: 83.00, dec: -0.30, magnitude: 2.2 },
    
    // Другие яркие звезды
    { name: "Сириус", ra: 101.29, dec: -16.72, magnitude: -1.5 },
    { name: "Вега", ra: 279.23, dec: 38.78, magnitude: 0.0 },
    { name: "Альтаир", ra: 297.69, dec: 8.87, magnitude: 0.8 },
    { name: "Денеб", ra: 310.36, dec: 45.28, magnitude: 1.3 },
    { name: "Арктур", ra: 213.92, dec: 19.18, magnitude: -0.05 },
    { name: "Капелла", ra: 79.17, dec: 45.99, magnitude: 0.1 },
    { name: "Процион", ra: 114.82, dec: 5.22, magnitude: 0.3 },
];

/**
 * Соединения между звездами для отображения созвездий
 * Каждая пара индексов указывает на соединение двух звезд
 */
const CONSTELLATION_CONNECTIONS = {
    // Большая Медведица (индексы звезд в каталоге)
    "Большая Медведица": [
        [1, 2], [2, 3], [3, 4],  // Ковш
        [4, 5], [5, 6], [6, 7],  // Ручка
        [1, 4]  // Дополнительная линия
    ],
    
    // Кассиопея
    "Кассиопея": [
        [8, 9], [9, 10], [10, 11], [11, 12]
    ],
    
    // Орион
    "Орион": [
        [13, 15], [15, 17],  // Пояс
        [13, 14], [14, 16],  // Квадрат
        [16, 17], [17, 13]
    ]
};

// ============================================================================
// АСТРОНОМИЧЕСКИЕ РАСЧЕТЫ
// ============================================================================

/**
 * Класс для астрономических вычислений
 */
class AstronomyCalculator {
    /**
     * Конструктор
     * @param {number} latitude - Широта места наблюдения
     * @param {number} longitude - Долгота места наблюдения
     */
    constructor(latitude, longitude) {
        this.latitude = latitude;
        this.longitude = longitude;
    }
    
    /**
     * Расчет юлианской даты
     * Юлианская дата - непрерывный счет дней от 1 января 4713 года до н.э.
     * @param {Date} date - Дата наблюдения
     * @returns {number} Юлианская дата
     */
    calculateJulianDate(date) {
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const hour = date.getHours();
        const minute = date.getMinutes();
        const second = date.getSeconds();
        
        // Формула для расчета юлианской даты
        const a = Math.floor((14 - month) / 12);
        const y = year + 4800 - a;
        const m = month + 12 * a - 3;
        
        const jd = day + Math.floor((153 * m + 2) / 5) + 365 * y + 
                   Math.floor(y / 4) - Math.floor(y / 100) + 
                   Math.floor(y / 400) - 32045;
        
        // Добавляем время суток
        const timeFraction = (hour - 12) / 24 + minute / 1440 + second / 86400;
        
        return jd + timeFraction;
    }
    
    /**
     * Расчет местного звездного времени
     * Звездное время показывает положение точки весеннего равноденствия
     * @param {Date} date - Дата и время наблюдения
     * @returns {number} Местное звездное время в градусах
     */
    calculateLocalSiderealTime(date) {
        const jd = this.calculateJulianDate(date);
        
        // Юлианские века от J2000.0
        const T = (jd - 2451545.0) / 36525.0;
        
        // Среднее звездное время в Гринвиче (в градусах)
        let gst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) +
                  0.000387933 * T * T - T * T * T / 38710000.0;
        
        // Нормализация в диапазон [0, 360)
        gst = ((gst % 360) + 360) % 360;
        
        // Местное звездное время
        let lst = gst + this.longitude;
        lst = ((lst % 360) + 360) % 360;
        
        return lst;
    }
    
    /**
     * Преобразование экваториальных координат в горизонтальные
     * Экваториальные: прямое восхождение (RA) и склонение (Dec)
     * Горизонтальные: азимут и высота над горизонтом
     * @param {number} ra - Прямое восхождение в градусах
     * @param {number} dec - Склонение в градусах
     * @param {number} lst - Местное звездное время в градусах
     * @returns {Object} Объект с азимутом и высотой
     */
    equatorialToHorizontal(ra, dec, lst) {
        // Часовой угол
        const ha = lst - ra;
        
        // Преобразование в радианы
        const haRad = this.toRadians(ha);
        const decRad = this.toRadians(dec);
        const latRad = this.toRadians(this.latitude);
        
        // Расчет высоты (altitude)
        const sinAlt = Math.sin(decRad) * Math.sin(latRad) + 
                       Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
        const alt = Math.asin(sinAlt);
        
        // Расчет азимута (azimuth)
        const cosA = (Math.sin(decRad) - Math.sin(alt) * Math.sin(latRad)) / 
                     (Math.cos(alt) * Math.cos(latRad));
        
        // Корректировка для правильного квадранта
        let az = Math.acos(Math.max(-1, Math.min(1, cosA)));
        
        if (Math.sin(haRad) > 0) {
            az = 2 * Math.PI - az;
        }
        
        return {
            azimuth: this.toDegrees(az),
            altitude: this.toDegrees(alt)
        };
    }
    
    /**
     * Проверка видимости звезды
     * @param {number} altitude - Высота над горизонтом в градусах
     * @returns {boolean} true если звезда видима
     */
    isStarVisible(altitude) {
        // Звезда видима, если она над горизонтом (с небольшим запасом)
        return altitude > -2;
    }
    
    /**
     * Преобразование градусов в радианы
     */
    toRadians(degrees) {
        return degrees * Math.PI / 180;
    }
    
    /**
     * Преобразование радиан в градусы
     */
    toDegrees(radians) {
        return radians * 180 / Math.PI;
    }
}

// ============================================================================
// ЭКСПОРТ ФУНКЦИЙ
// ============================================================================

/**
 * Создание калькулятора для заданных координат
 * @param {number} lat - Широта
 * @param {number} lng - Долгота
 * @returns {AstronomyCalculator}
 */
function createAstronomyCalculator(lat, lng) {
    return new AstronomyCalculator(lat, lng);
}

/**
 * Получение данных о звездах
 * @returns {Array} Массив звезд
 */
function getStarCatalog() {
    return STAR_CATALOG;
}

/**
 * Получение соединений созвездий
 * @returns {Object} Объект с соединениями
 */
function getConstellationConnections() {
    return CONSTELLATION_CONNECTIONS;
}
