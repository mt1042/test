class Timer {
    constructor() {
        this.timeLeft = 0;
        this.totalTime = 0;
        this.timerId = null;
        this.isRunning = false;

        this.timerDisplay = document.getElementById('timerDisplay');
        this.timeElement = this.timerDisplay.querySelector('.time');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.progressCircle = document.getElementById('progressCircle');
        this.alarmSound = document.getElementById('alarmSound');

        this.circleCircumference = 2 * Math.PI * 130;

        this.init();
    }

    init() {
        this.progressCircle.style.strokeDasharray = this.circleCircumference;
        this.progressCircle.style.strokeDashoffset = this.circleCircumference;

        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const seconds = parseInt(btn.dataset.seconds);
                this.setTimer(seconds);
            });
        });

        document.getElementById('setCustomTimer').addEventListener('click', () => {
            const minutes = parseInt(document.getElementById('minutesInput').value) || 0;
            const seconds = parseInt(document.getElementById('secondsInput').value) || 0;
            const totalSeconds = minutes * 60 + seconds;
            if (totalSeconds > 0) {
                this.setTimer(totalSeconds);
            }
        });

        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
    }

    setTimer(seconds) {
        this.reset();
        this.timeLeft = seconds;
        this.totalTime = seconds;
        this.updateDisplay();
        this.updateProgress();
    }

    start() {
        if (this.timeLeft === 0) return;

        this.isRunning = true;
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        this.timerDisplay.classList.add('running');
        this.timerDisplay.classList.remove('finished');

        this.timerId = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            this.updateProgress();

            if (this.timeLeft <= 0) {
                this.finish();
            }
        }, 1000);
    }

    pause() {
        this.isRunning = false;
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.timerDisplay.classList.remove('running');

        if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
    }

    reset() {
        this.pause();
        this.timeLeft = this.totalTime;
        this.updateDisplay();
        this.updateProgress();
        this.timerDisplay.classList.remove('finished');
    }

    finish() {
        this.pause();
        this.timerDisplay.classList.add('finished');
        this.playAlarm();

        if (Notification.permission === 'granted') {
            new Notification('タイマー終了！', {
                body: '設定した時間が経過しました。',
                icon: '⏱️'
            });
        }
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        this.timeElement.textContent =
            `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    updateProgress() {
        if (this.totalTime === 0) {
            this.progressCircle.style.strokeDashoffset = this.circleCircumference;
            return;
        }

        const progress = this.timeLeft / this.totalTime;
        const offset = this.circleCircumference * (1 - progress);
        this.progressCircle.style.strokeDashoffset = offset;
    }

    playAlarm() {
        this.alarmSound.currentTime = 0;
        this.alarmSound.play().catch(e => console.log('音声再生エラー:', e));

        setTimeout(() => {
            this.alarmSound.pause();
        }, 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const timer = new Timer();

    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        const startBtn = document.getElementById('startBtn');
        const pauseBtn = document.getElementById('pauseBtn');

        if (!startBtn.disabled) {
            startBtn.click();
        } else if (!pauseBtn.disabled) {
            pauseBtn.click();
        }
    }

    if (e.code === 'KeyR') {
        document.getElementById('resetBtn').click();
    }
});
