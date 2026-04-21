/**
 * ============================================
 * ГЛАВНОЕ ПРИЛОЖЕНИЕ
 * ============================================
 * Этот модуль связывает все компоненты вместе
 * и обрабатывает взаимодействие с пользователем
 */

// ============================================================================
// ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ
// ============================================================================

let starMapRenderer = null;
let astronomyCalculator = null;

// Координаты по умолчанию (Москва)
let currentLatitude = 55.7558;
let currentLongitude = 37.6173;

// ============================================================================
// ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ
// ============================================================================

/**
 * Инициализация приложения после загрузки DOM
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('Инициализация приложения StarMap...');
    
    // Установка текущей даты в поле ввода
    setupDefaultDate();
    
    // Создание астрономического калькулятора
    astronomyCalculator = createAstronomyCalculator(currentLatitude, currentLongitude);
    
    // Создание рендерера карты
    const canvas = document.getElementById('star-map-canvas');
    if (canvas) {
        starMapRenderer = createStarMapRenderer(canvas);
        starMapRenderer.setAstronomyCalculator(astronomyCalculator);
        
        // Первая отрисовка с текущей датой
        renderCurrentMap();
    }
    
    // Навешивание обработчиков событий
    setupEventListeners();
    
    console.log('Приложение готово к работе!');
});

/**
 * Установка даты по умолчанию (сегодняшняя дата)
 */
function setupDefaultDate() {
    const dateInput = document.getElementById('event-date');
    const timeInput = document.getElementById('event-time');
    
    if (dateInput) {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        dateInput.value = `${year}-${month}-${day}`;
    }
    
    if (timeInput) {
        timeInput.value = '20:00';
    }
}

// ============================================================================
// ОБРАБОТЧИКИ СОБЫТИЙ
// ============================================================================

/**
 * Настройка всех обработчиков событий
 */
function setupEventListeners() {
    // Кнопка генерации карты
    const generateBtn = document.getElementById('generate-map');
    if (generateBtn) {
        generateBtn.addEventListener('click', handleGenerateMap);
    }
    
    // Кнопка определения геолокации
    const geoBtn = document.getElementById('geo-location');
    if (geoBtn) {
        geoBtn.addEventListener('click', handleGeoLocation);
    }
    
    // Кнопки управления картой
    const rotateBtn = document.getElementById('rotate-map');
    if (rotateBtn) {
        rotateBtn.addEventListener('click', handleRotateMap);
    }
    
    const toggleConstellationsBtn = document.getElementById('toggle-constellations');
    if (toggleConstellationsBtn) {
        toggleConstellationsBtn.addEventListener('click', handleToggleConstellations);
    }
    
    const toggleGridBtn = document.getElementById('toggle-grid');
    if (toggleGridBtn) {
        toggleGridBtn.addEventListener('click', handleToggleGrid);
    }
    
    // Кнопки действий
    const downloadPngBtn = document.getElementById('download-png');
    if (downloadPngBtn) {
        downloadPngBtn.addEventListener('click', handleDownloadPng);
    }
    
    const downloadPdfBtn = document.getElementById('download-pdf');
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', handleDownloadPdf);
    }
    
    const printBtn = document.getElementById('print-map');
    if (printBtn) {
        printBtn.addEventListener('click', handlePrint);
    }
    
    // Обработчики изменения полей ввода
    const locationInput = document.getElementById('location-input');
    if (locationInput) {
        locationInput.addEventListener('change', handleLocationChange);
    }
}

// ============================================================================
// ОБРАБОТЧИКИ ДЛЯ КНОПОК
// ============================================================================

/**
 * Обработка нажатия кнопки генерации карты
 */
function handleGenerateMap() {
    console.log('Генерация карты звездного неба...');
    
    // Получение данных из формы
    const eventData = getFormData();
    
    // Валидация данных
    if (!validateFormData(eventData)) {
        alert('Пожалуйста, заполните все обязательные поля');
        return;
    }
    
    // Обновление координат
    updateCoordinates(eventData.latitude, eventData.longitude);
    
    // Отрисовка карты
    renderCurrentMap();
    
    // Показ области предпросмотра
    showMapPreview();
    
    console.log('Карта успешно сгенерирована!');
}

/**
 * Обработка нажатия кнопки геолокации
 */
function handleGeoLocation() {
    console.log('Запрос геолокации...');
    
    if (!navigator.geolocation) {
        alert('Ваш браузер не поддерживает геолокацию');
        return;
    }
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            currentLatitude = position.coords.latitude;
            currentLongitude = position.coords.longitude;
            
            // Обновление отображения координат
            updateCoordinatesDisplay(currentLatitude, currentLongitude);
            
            // Обновление поля местоположения
            const locationInput = document.getElementById('location-input');
            if (locationInput) {
                locationInput.value = 'Текущее местоположение';
            }
            
            console.log(`Геолокация определена: ${currentLatitude}, ${currentLongitude}`);
        },
        (error) => {
            console.error('Ошибка получения геолокации:', error);
            alert('Не удалось определить ваше местоположение');
        }
    );
}

/**
 * Обработка вращения карты
 */
function handleRotateMap() {
    if (starMapRenderer) {
        starMapRenderer.rotate(45); // Поворот на 45 градусов
        renderCurrentMap();
    }
}

/**
 * Обработка переключения созвездий
 */
function handleToggleConstellations() {
    if (starMapRenderer) {
        starMapRenderer.toggleConstellations();
        renderCurrentMap();
    }
}

/**
 * Обработка переключения сетки
 */
function handleToggleGrid() {
    if (starMapRenderer) {
        starMapRenderer.toggleGrid();
        renderCurrentMap();
    }
}

/**
 * Обработка скачивания PNG
 */
function handleDownloadPng() {
    if (!starMapRenderer) return;
    
    const canvas = document.getElementById('star-map-canvas');
    if (!canvas) return;
    
    // Создание ссылки для скачивания
    const link = document.createElement('a');
    link.download = `starmap-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    
    console.log('PNG загружен');
}

/**
 * Обработка скачивания PDF
 */
function handleDownloadPdf() {
    // Упрощенная реализация - в реальном проекте нужно подключить библиотеку jsPDF
    alert('Функция экспорта в PDF будет доступна в следующей версии!\n\nПока вы можете сделать скриншот или использовать кнопку "Печать".');
    
    console.log('PDF экспорт запрошен');
}

/**
 * Обработка печати
 */
function handlePrint() {
    const canvas = document.getElementById('star-map-canvas');
    if (!canvas) return;
    
    // Создание окна для печати
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Карта звездного неба</title>
            <style>
                body {
                    margin: 0;
                    padding: 20px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 100vh;
                    background: #0a0a1a;
                }
                canvas {
                    max-width: 100%;
                    height: auto;
                }
                @media print {
                    body {
                        background: white;
                    }
                }
            </style>
        </head>
        <body>
            <img src="${canvas.toDataURL('image/png')}" alt="Карта звездного неба">
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
    
    console.log('Печать инициирована');
}

/**
 * Обработка изменения местоположения
 */
function handleLocationChange() {
    const locationInput = document.getElementById('location-input');
    if (!locationInput) return;
    
    const location = locationInput.value.trim();
    
    // В реальном проекте здесь был бы вызов API геокодинга
    // Для демонстрации используем заглушки
    const coordinates = geocodeLocation(location);
    
    if (coordinates) {
        currentLatitude = coordinates.lat;
        currentLongitude = coordinates.lng;
        updateCoordinatesDisplay(currentLatitude, currentLongitude);
    }
}

// ============================================================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ============================================================================

/**
 * Получение данных из формы
 * @returns {Object} Объект с данными формы
 */
function getFormData() {
    const dateInput = document.getElementById('event-date');
    const timeInput = document.getElementById('event-time');
    const locationInput = document.getElementById('location-input');
    const eventTitle = document.getElementById('event-title');
    const eventText = document.getElementById('event-text');
    
    const dateValue = dateInput ? dateInput.value : '';
    const timeValue = timeInput ? timeInput.value : '20:00';
    
    // Создание объекта Date из введенных данных
    const eventDate = new Date(`${dateValue}T${timeValue}`);
    
    return {
        date: eventDate,
        latitude: currentLatitude,
        longitude: currentLongitude,
        location: locationInput ? locationInput.value : '',
        title: eventTitle ? eventTitle.value : '',
        text: eventText ? eventText.value : ''
    };
}

/**
 * Валидация данных формы
 * @param {Object} data - Данные формы
 * @returns {boolean} true если данные валидны
 */
function validateFormData(data) {
    if (!data.date || isNaN(data.date.getTime())) {
        return false;
    }
    
    if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number') {
        return false;
    }
    
    return true;
}

/**
 * Обновление координат калькулятора
 * @param {number} lat - Широта
 * @param {number} lng - Долгота
 */
function updateCoordinates(lat, lng) {
    if (astronomyCalculator) {
        astronomyCalculator.latitude = lat;
        astronomyCalculator.longitude = lng;
    }
}

/**
 * Обновление отображения координат
 * @param {number} lat - Широта
 * @param {number} lng - Долгота
 */
function updateCoordinatesDisplay(lat, lng) {
    const latDisplay = document.getElementById('lat-display');
    const lngDisplay = document.getElementById('lng-display');
    
    if (latDisplay) {
        latDisplay.textContent = lat.toFixed(4);
    }
    
    if (lngDisplay) {
        lngDisplay.textContent = lng.toFixed(4);
    }
}

/**
 * Отрисовка текущей карты
 */
function renderCurrentMap() {
    if (!starMapRenderer) return;
    
    const formData = getFormData();
    starMapRenderer.render(formData.date);
}

/**
 * Показ области предпросмотра карты
 */
function showMapPreview() {
    const preview = document.getElementById('map-preview');
    if (preview) {
        preview.classList.add('active');
        
        // Прокрутка к карте
        preview.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

/**
 * Простая функция геокодинга (заглушка)
 * В реальном проекте нужно использовать API (Google Maps, Yandex Maps, etc.)
 * @param {string} location - Название места
 * @returns {Object|null} Объект с координатами или null
 */
function geocodeLocation(location) {
    // Заглушка с несколькими городами
    const cities = {
        'москва': { lat: 55.7558, lng: 37.6173 },
        'санкт-петербург': { lat: 59.9343, lng: 30.3351 },
        'новосибирск': { lat: 55.0084, lng: 82.9357 },
        'екатеринбург': { lat: 56.8389, lng: 60.6057 },
        'казань': { lat: 55.7961, lng: 49.1064 },
        'нижний новгород': { lat: 56.2965, lng: 43.9361 },
        'челябинск': { lat: 55.1644, lng: 61.4368 },
        'самара': { lat: 53.2001, lng: 50.1500 },
        'омск': { lat: 54.9885, lng: 73.3242 },
        'ростов-на-дону': { lat: 47.2357, lng: 39.7015 },
        'уфа': { lat: 54.7388, lng: 55.9721 },
        'красноярск': { lat: 56.0153, lng: 92.8932 },
        'воронеж': { lat: 51.6720, lng: 39.1843 },
        'пермь': { lat: 58.0105, lng: 56.2502 },
        'волгоград': { lat: 48.7080, lng: 44.5133 }
    };
    
    const normalizedLocation = location.toLowerCase().trim();
    
    // Поиск по базе городов
    for (const [cityName, coords] of Object.entries(cities)) {
        if (normalizedLocation.includes(cityName)) {
            return coords;
        }
    }
    
    // Если город не найден, возвращаем координаты Москвы по умолчанию
    console.log(`Город "${location}" не найден, используются координаты Москвы`);
    return { lat: 55.7558, lng: 37.6173 };
}

// ============================================================================
// ЭКСПОРТ ФУНКЦИЙ (для использования в других модулях)
// ============================================================================

window.StarMapApp = {
    renderCurrentMap,
    updateCoordinates,
    getFormData
};
