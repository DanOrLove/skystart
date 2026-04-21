/**
 * ============================================
 * АСТРОНОМИЧЕСКИЕ ФУНКЦИИ
 * ============================================
 * Этот модуль содержит функции для расчета положения
 * звезд и созвездий на небесной сфере
 * 
 * Основано на данных и алгоритмах сайта meteoweb.ru
 * Использует каталог Hipparcos и проекции VirtualSky
 */

// ============================================================================
// КОНСТАНТЫ И БАЗОВЫЕ ДАННЫЕ
// ============================================================================

/**
 * Расширенный каталог звезд на основе данных Hipparcos
 * Формат: [HIP номер, видимая величина, прямое восхождение (часы), склонение (градусы)]
 * Данные адаптированы из VirtualSky (библиотека используемая на meteoweb.ru)
 */
const STAR_CATALOG_HIPPARCOS = [
    // Полярная звезда (Малая Медведица)
    { hip: 11767, name: "Полярная", ra: 37.95, dec: 89.26, magnitude: 2.0 },
    
    // Большая Медведица - ковш и ручка
    { hip: 43015, name: "Дубхе", ra: 165.93, dec: 61.76, magnitude: 1.8 },
    { hip: 43234, name: "Мерак", ra: 165.47, dec: 56.38, magnitude: 2.4 },
    { hip: 44248, name: "Фекда", ra: 179.90, dec: 53.70, magnitude: 2.4 },
    { hip: 44539, name: "Мегрец", ra: 183.78, dec: 57.03, magnitude: 3.3 },
    { hip: 45180, name: "Алиот", ra: 192.60, dec: 55.96, magnitude: 1.8 },
    { hip: 45542, name: "Мицар", ra: 197.71, dec: 54.92, magnitude: 2.2 },
    { hip: 46146, name: "Алькаид", ra: 206.77, dec: 49.31, magnitude: 1.9 },
    
    // Кассиопея - W-образное созвездие
    { hip: 3179, name: "Шедар", ra: 10.13, dec: 56.54, magnitude: 2.2 },
    { hip: 4427, name: "Каф", ra: 14.18, dec: 59.15, magnitude: 2.3 },
    { hip: 4328, name: "Гамма Кас", ra: 14.18, dec: 60.72, magnitude: 2.5 },
    { hip: 8886, name: "Рукбах", ra: 28.60, dec: 63.67, magnitude: 2.7 },
    { hip: 8629, name: "Сегин", ra: 27.87, dec: 63.40, magnitude: 3.4 },
    
    // Орион - охотник
    { hip: 27989, name: "Бетельгейзе", ra: 88.79, dec: 7.41, magnitude: 0.5 },
    { hip: 24436, name: "Ригель", ra: 78.63, dec: -8.20, magnitude: 0.1 },
    { hip: 25336, name: "Беллатрикс", ra: 81.28, dec: 6.35, magnitude: 1.6 },
    { hip: 25930, name: "Саиф", ra: 83.00, dec: -0.30, magnitude: 2.3 },
    { hip: 26727, name: "Альнитак", ra: 85.19, dec: -1.94, magnitude: 1.9 },
    { hip: 26311, name: "Альнилам", ra: 84.05, dec: -1.20, magnitude: 1.7 },
    { hip: 25918, name: "Минтака", ra: 83.00, dec: -0.30, magnitude: 2.2 },
    
    // Зимние яркие звезды
    { hip: 32349, name: "Сириус", ra: 101.29, dec: -16.72, magnitude: -1.5 },
    { hip: 91262, name: "Вега", ra: 279.23, dec: 38.78, magnitude: 0.0 },
    { hip: 97649, name: "Альтаир", ra: 297.69, dec: 8.87, magnitude: 0.8 },
    { hip: 102098, name: "Денеб", ra: 310.36, dec: 45.28, magnitude: 1.3 },
    { hip: 69673, name: "Арктур", ra: 213.92, dec: 19.18, magnitude: -0.05 },
    { hip: 24608, name: "Капелла", ra: 79.17, dec: 46.00, magnitude: 0.1 },
    { hip: 37279, name: "Процион", ra: 114.82, dec: 5.22, magnitude: 0.3 },
    
    // Летний треугольник и другие
    { hip: 80763, name: "Антарес", ra: 247.35, dec: -26.43, magnitude: 1.0 },
    { hip: 60718, name: "Спика", ra: 201.29, dec: -11.16, magnitude: 1.0 },
    { hip: 49669, name: "Регул", ra: 152.09, dec: 11.97, magnitude: 1.4 },
    { hip: 54061, name: "Дубхе B", ra: 165.95, dec: 61.77, magnitude: 4.8 },
    
    // Дополнительные звезды для красоты карты
    { hip: 14576, name: "Эльнат", ra: 47.04, dec: 40.96, magnitude: 2.1 },
    { hip: 23453, name: "Альдебаран", ra: 68.98, dec: 16.51, magnitude: 0.9 },
    { hip: 30419, name: "Кастор", ra: 113.65, dec: 31.89, magnitude: 1.6 },
    { hip: 30324, name: "Поллукс", ra: 116.33, dec: 28.03, magnitude: 1.1 },
    { hip: 36850, name: "Гамма Девы", ra: 175.53, dec: -1.49, magnitude: 2.7 },
    { hip: 42412, name: "Спика", ra: 201.29, dec: -11.16, magnitude: 1.0 },
    { hip: 65474, name: "Антарес", ra: 247.35, dec: -26.43, magnitude: 1.0 },
    { hip: 70890, name: "Вега", ra: 279.23, dec: 38.78, magnitude: 0.0 },
    { hip: 75590, name: "Альтаир", ra: 297.69, dec: 8.87, magnitude: 0.8 },
    { hip: 88796, name: "Денеб", ra: 310.36, dec: 45.28, magnitude: 1.3 },
    { hip: 106673, name: "Фомальгаут", ra: 344.69, dec: -29.62, magnitude: 1.2 },
];

/**
 * Соединения между звездами для отображения созвездий
 * Использует HIP номера звезд для идентификации
 * Структура данных основана на подходе VirtualSky с meteoweb.ru
 */
const CONSTELLATION_CONNECTIONS = {
    // Большая Медведица - одно из самых узнаваемых созвездий
    "Большая Медведица": {
        stars: [43015, 43234, 44248, 44539, 45180, 45542, 46146],
        lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [0, 3]]
    },
    
    // Кассиопея - W-образное созвездие
    "Кассиопея": {
        stars: [3179, 4328, 4427, 8629, 8886],
        lines: [[0, 1], [1, 2], [2, 3], [3, 4]]
    },
    
    // Орион - охотник с поясом из трех звезд
    "Орион": {
        stars: [27989, 25336, 24436, 25930, 26727, 26311, 25918],
        lines: [[0, 2], [0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [4, 6]]
    },
    
    // Малая Медведица с Полярной звездой
    "Малая Медведица": {
        stars: [11767, 54061, 43015, 43234],
        lines: [[0, 1], [1, 2], [2, 3]]
    },
    
    // Телец с Альдебараном и Плеядами
    "Телец": {
        stars: [23453, 14576],
        lines: [[0, 1]]
    },
    
    // Близнецы - Кастор и Поллукс
    "Близнецы": {
        stars: [30419, 30324],
        lines: [[0, 1]]
    },
    
    // Лев с яркой звездой Регул
    "Лев": {
        stars: [49669],
        lines: []
    },
    
    // Дева со Спикой
    "Дева": {
        stars: [42412, 36850],
        lines: [[0, 1]]
    },
    
    // Скорпион с Антаресом
    "Скорпион": {
        stars: [80763, 65474],
        lines: [[0, 1]]
    },
    
    // Летний треугольник
    "Летний Треугольник": {
        stars: [91262, 97649, 88796],
        lines: [[0, 1], [1, 2], [2, 0]]
    },
    
    // Зимний шестиугольник
    "Зимний Шестиугольник": {
        stars: [27989, 32349, 37279, 30419, 24608, 23453],
        lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]
    }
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
 * Получение данных о звездах из каталога Hipparcos
 * @returns {Array} Массив звезд с полными данными
 */
function getStarCatalog() {
    return STAR_CATALOG_HIPPARCOS;
}

/**
 * Получение соединений созвездий
 * @returns {Object} Объект с соединениями по названиям
 */
function getConstellationConnections() {
    return CONSTELLATION_CONNECTIONS;
}

/**
 * Поиск звезды по HIP номеру в каталоге
 * @param {number} hipNumber - HIP номер звезды
 * @returns {Object|null} Объект звезды или null если не найдена
 */
function findStarByHip(hipNumber) {
    return STAR_CATALOG_HIPPARCOS.find(star => star.hip === hipNumber) || null;
}

/**
 * Получение всех звезд указанного созвездия
 * @param {string} constellationName - Название созвездия
 * @returns {Array} Массив звезд созвездия
 */
function getConstellationStars(constellationName) {
    const constellation = CONSTELLATION_CONNECTIONS[constellationName];
    if (!constellation) return [];
    
    return constellation.stars.map(hip => findStarByHip(hip)).filter(star => star !== null);
}

/**
 * Фильтрация звезд по видимой величине (яркости)
 * @param {number} maxMagnitude - Максимальная видимая величина
 * @returns {Array} Отфильтрованный массив звезд
 */
function filterStarsByMagnitude(maxMagnitude) {
    return STAR_CATALOG_HIPPARCOS.filter(star => star.magnitude <= maxMagnitude);
}
