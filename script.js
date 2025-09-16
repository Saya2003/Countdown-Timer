const days = document.getElementById('days');
const hours = document.getElementById('hours');
const mins = document.getElementById('mins');
const secs = document.getElementById('secs');

const eventTitleDisplay = document.getElementById('eventTitle');
const eventSelect = document.getElementById('event-select');
const targetDateInput = document.getElementById('targetDateInput');
const timezoneSelect = document.getElementById('timezone-select');
const eventDescriptionInput = document.getElementById('eventDescriptionInput');
const startButton = document.getElementById('startButton');
const resetButton = document.getElementById('resetButton');
const progressBar = document.getElementById('progressBar');
const testConfettiButton = document.getElementById('testConfettiButton');

let countDownInterval;
let startTime;

const predefinedEvents = [
    {
        value: 'custom',
        text: 'Custom Date',
        getDate: () => {
            const dateValue = targetDateInput.value;
            if (!dateValue) {
                alert("Please select a valid date!");
                return null;
            }
            return new Date(`${dateValue}T00:00:00.000Z`);
        }
    },
    {
        value: 'newYear',
        text: 'New Year\'s Day',
        getDate: () => {
            const now = new Date();
            const currentYear = now.getFullYear();
            return new Date(`${currentYear + 1}-01-01T00:00:00`);
        }
    },
    {
        value: 'christmas',
        text: 'Christmas',
        getDate: () => {
            const now = new Date();
            const currentYear = now.getFullYear();
            let targetDate = new Date(`${currentYear}-12-25T00:00:00`);
            if (targetDate.getTime() < now.getTime()) {
                targetDate = new Date(`${currentYear + 1}-12-25T00:00:00`);
            }
            return targetDate;
        }
    },
    {
        value: 'halloween',
        text: 'Halloween',
        getDate: () => {
            const now = new Date();
            const currentYear = now.getFullYear();
            let targetDate = new Date(`${currentYear}-10-31T00:00:00`);
            if (targetDate.getTime() < now.getTime()) {
                targetDate = new Date(`${currentYear + 1}-10-31T00:00:00`);
            }
            return targetDate;
        }
    },
    {
        value: 'other', // Add the new "other" event
        text: 'Other Event',
        getDate: () => {
            const dateValue = targetDateInput.value;
            if (!dateValue) {
                alert("Please select a valid date!");
                return null;
            }
            return new Date(`${dateValue}T00:00:00.000Z`);
        }
    }
];

const formatTime = (time) => {
    return time < 10 && time >= 0 ? `0${time}` : time;
};

const launchConfetti = () => {
    confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 }
    });
};

const updateCountDown = (deadline) => {
    const currentTime = new Date();
    const timeDifference = deadline - currentTime;

    const totalDuration = deadline - startTime;
    const elapsed = totalDuration - timeDifference;
    const progressPercentage = (elapsed / totalDuration) * 100;

    if (isNaN(totalDuration) || totalDuration <= 0) {
        progressBar.value = 0;
    } else {
        progressBar.value = progressPercentage;
    }

    if (timeDifference <= 0) {
        clearInterval(countDownInterval);
        days.textContent = '00';
        hours.textContent = '00';
        mins.textContent = '00';
        secs.textContent = '00';
        progressBar.value = 100;
        launchConfetti();
        localStorage.removeItem('countdownTargetDate');
        localStorage.removeItem('countdownDescription');
        localStorage.removeItem('countdownStartTime');
        enableInputs();
        return;
    }

    let calcSecs = Math.floor(timeDifference / 1000) % 60;
    let calcMins = Math.floor(timeDifference / 1000 / 60) % 60;
    let calcHours = Math.floor(timeDifference / 1000 / 60 / 60) % 24;
    let calcDays = Math.floor(timeDifference / 1000 / 60 / 60 / 24);

    days.textContent = formatTime(calcDays);
    mins.textContent = formatTime(calcMins);
    hours.textContent = formatTime(calcHours);
    secs.textContent = formatTime(calcSecs);
};

const enableInputs = () => {
    startButton.disabled = false;
    resetButton.disabled = true;
    targetDateInput.disabled = false;
    eventSelect.disabled = false;
    timezoneSelect.disabled = false;
    eventDescriptionInput.disabled = false;
    eventTitleDisplay.textContent = "We are Coming Soon!";
    progressBar.value = 0;
    days.textContent = '00';
    hours.textContent = '00';
    mins.textContent = '00';
    secs.textContent = '00';

    eventSelect.value = 'custom';
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 7);
    targetDateInput.valueAsDate = defaultDate;
};

const disableInputs = () => {
    startButton.disabled = true;
    resetButton.disabled = false;
    targetDateInput.disabled = true;
    eventSelect.disabled = true;
    timezoneSelect.disabled = true;
    eventDescriptionInput.disabled = true;
};

const resetCountdown = () => {
    clearInterval(countDownInterval);
    localStorage.removeItem('countdownTargetDate');
    localStorage.removeItem('countdownDescription');
    localStorage.removeItem('countdownStartTime');
    enableInputs();
};

const startCountdown = () => {
    const selectedEvent = eventSelect.value;
    const eventData = predefinedEvents.find(e => e.value === selectedEvent);

    if (!eventData) return;

    const targetDate = eventData.getDate();
    if (!targetDate) return;

    const selectedTimezone = timezoneSelect.value;
    const userTargetDate = new Date(targetDate.toLocaleString('en-US', { timeZone: selectedTimezone }));

    const customTitle = eventDescriptionInput.value.trim();
    if (customTitle) {
        eventTitleDisplay.textContent = customTitle;
    } else {
        eventTitleDisplay.textContent = eventData.text;
    }

    if (countDownInterval) {
        clearInterval(countDownInterval);
    }
    
    startTime = new Date();
    
    localStorage.setItem('countdownTargetDate', userTargetDate.getTime());
    localStorage.setItem('countdownDescription', eventTitleDisplay.textContent);
    localStorage.setItem('countdownStartTime', startTime.getTime());

    updateCountDown(userTargetDate);
    countDownInterval = setInterval(() => updateCountDown(userTargetDate), 1000);
    disableInputs();
};

const populateEventSelect = () => {
    predefinedEvents.forEach(event => {
        const option = document.createElement('option');
        option.value = event.value;
        option.textContent = event.text;
        eventSelect.appendChild(option);
    });
};

eventSelect.addEventListener('change', () => {
    const selectedEvent = eventSelect.value;
    if (selectedEvent === 'custom' || selectedEvent === 'other') {
        targetDateInput.disabled = false;
        eventDescriptionInput.disabled = false;
        eventDescriptionInput.value = "";
        eventDescriptionInput.placeholder = "e.g., My Birthday!";
    } else {
        targetDateInput.disabled = true;
        eventDescriptionInput.disabled = true;
        const eventData = predefinedEvents.find(e => e.value === selectedEvent);
        eventDescriptionInput.value = eventData.text;
        eventDescriptionInput.placeholder = `e.g., ${eventData.text}`;
    }
});

startButton.addEventListener('click', startCountdown);
resetButton.addEventListener('click', resetCountdown);
testConfettiButton.addEventListener('click', launchConfetti);

const initializeCountdown = () => {
    const savedDate = localStorage.getItem('countdownTargetDate');
    const savedDescription = localStorage.getItem('countdownDescription');
    const savedStartTime = localStorage.getItem('countdownStartTime');
    
    populateEventSelect();

    if (savedDate && savedDescription && savedStartTime) {
        const targetDate = new Date(parseInt(savedDate, 10));
        startTime = new Date(parseInt(savedStartTime, 10));
        eventTitleDisplay.textContent = savedDescription;

        if (targetDate.getTime() > new Date().getTime()) {
            updateCountDown(targetDate);
            countDownInterval = setInterval(() => updateCountDown(targetDate), 1000);
            disableInputs();
        } else {
            localStorage.removeItem('countdownTargetDate');
            localStorage.removeItem('countdownDescription');
            localStorage.removeItem('countdownStartTime');
            enableInputs();
        }
    } else {
        enableInputs();
    }
};

initializeCountdown();