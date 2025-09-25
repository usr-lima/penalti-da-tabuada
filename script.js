document.addEventListener('DOMContentLoaded', () => {
    const menuSelection = document.getElementById('menu-selection');
    const gameScreen = document.getElementById('game-screen');
    const menuButtons = document.querySelectorAll('.menu-btn');
    
    const questionElement = document.getElementById('question');
    const optionButtons = [
        document.getElementById('option1'),
        document.getElementById('option2'),
        document.getElementById('option3')
    ];
    const ball = document.getElementById('ball');
    const goalkeeper = document.getElementById('goalkeeper');
    const goalsSpan = document.getElementById('goals');
    const missesSpan = document.getElementById('misses');
    const resetButton = document.getElementById('reset-button');
    const crowd = document.querySelector('.crowd');
    const feedbackMessage = document.getElementById('feedback-message');

    let num1, num2, correctAnswer;
    let goals = 0;
    let misses = 0;
    let gameActive = false;
    let selectedTabuada = 'aleatorio';

    // Esconde o menu e inicia o jogo com a tabuada selecionada
    function startGame(tabuada) {
        selectedTabuada = tabuada;
        menuSelection.style.display = 'none';
        gameScreen.style.display = 'flex';
        setTimeout(() => gameScreen.classList.add('active'), 10);
        gameActive = true;
        updateScore();
        generateQuestion();
    }

    // Configura os botões do menu
    menuButtons.forEach(button => {
        button.addEventListener('click', () => {
            startGame(button.dataset.tabuada);
        });
    });

    function generateQuestion() {
        if (selectedTabuada === 'aleatorio') {
            num1 = Math.floor(Math.random() * 10) + 1;
            num2 = Math.floor(Math.random() * 10) + 1;
        } else {
            num1 = parseInt(selectedTabuada);
            num2 = Math.floor(Math.random() * 10) + 1;
        }
        
        correctAnswer = num1 * num2;
        questionElement.textContent = `Quanto é ${num1} x ${num2}?`;

        const options = generateOptions(correctAnswer);
        options.sort(() => Math.random() - 0.5); 

        optionButtons.forEach((button, index) => {
            button.textContent = options[index];
            button.onclick = () => handleAnswer(parseInt(button.textContent));
            button.disabled = false;
        });
        
        resetBallAndGoalkeeper();
    }

    function generateOptions(correct) {
        let options = new Set();
        options.add(correct);

        while (options.size < 3) {
            let fakeAnswer = Math.floor(Math.random() * 100) + 1;
            if (fakeAnswer !== correct && Math.abs(fakeAnswer - correct) > 2) {
                options.add(fakeAnswer);
            }
        }
        return Array.from(options);
    }

    function resetBallAndGoalkeeper() {
        ball.className = 'ball'; 
        goalkeeper.className = 'goalkeeper';
        
        goalkeeper.querySelector('.gk-arm.left').style.transform = '';
        goalkeeper.querySelector('.gk-arm.right').style.transform = '';
        goalkeeper.querySelector('.gk-leg.left').style.transform = '';
        goalkeeper.querySelector('.gk-leg.right').style.transform = '';

        feedbackMessage.classList.remove('show');
    }

    function disableOptions() {
        optionButtons.forEach(button => button.disabled = true);
    }

    function updateScore() {
        goalsSpan.textContent = `Gols: ${goals}`;
        missesSpan.textContent = `Erros: ${misses}`;
    }

    function showFeedback(message, isGoal) {
        feedbackMessage.textContent = message;
        feedbackMessage.style.color = isGoal ? '#f1c40f' : '#e74c3c';
        feedbackMessage.classList.add('show');
    }

    function animatePenalty(isGoal) {
        disableOptions();
        
        const goalkeeperSaveTarget = Math.floor(Math.random() * 3);
        
        let ballTargetClass;
        let gkClassForAttempt;

        if (isGoal) {
            showFeedback("GOL!!!!", true);
            crowd.classList.add('celebrate');

            if (goalkeeperSaveTarget === 0) {
                ballTargetClass = (Math.random() < 0.5) ? 'shoot-goal-center' : 'shoot-goal-right';
                gkClassForAttempt = 'save-left';
            } else if (goalkeeperSaveTarget === 1) {
                ballTargetClass = (Math.random() < 0.5) ? 'shoot-goal-left' : 'shoot-goal-right';
                gkClassForAttempt = 'save-center';
            } else {
                ballTargetClass = (Math.random() < 0.5) ? 'shoot-goal-center' : 'shoot-goal-left';
                gkClassForAttempt = 'save-right';
            }
        } else {
            showFeedback("UUUUUHHHH QUASE!", false);
            
            if (goalkeeperSaveTarget === 0) {
                gkClassForAttempt = 'save-left';
                ballTargetClass = 'shoot-goal-left';
            } else if (goalkeeperSaveTarget === 1) {
                gkClassForAttempt = 'save-center';
                ballTargetClass = 'shoot-goal-center';
            } else {
                gkClassForAttempt = 'save-right';
                ballTargetClass = 'shoot-goal-right';
            }
            
            const missTypes = ['shoot-miss-left', 'shoot-miss-right', 'shoot-miss-over'];
            const outcome = Math.random();

            if (outcome < 0.6) {
                if (
                    (gkClassForAttempt === 'save-left' && ballTargetClass.includes('left')) ||
                    (gkClassForAttempt === 'save-center' && ballTargetClass.includes('center')) ||
                    (gkClassForAttempt === 'save-right' && ballTargetClass.includes('right'))
                ) {
                    // Goleiro defendeu, a bola vai na direção da defesa
                } else {
                    ballTargetClass = missTypes[Math.floor(Math.random() * missTypes.length)];
                }
            } else {
                 ballTargetClass = missTypes[Math.floor(Math.random() * missTypes.length)];
            }
        }

        ball.classList.add(ballTargetClass);
        goalkeeper.classList.add(gkClassForAttempt);

        setTimeout(() => {
            crowd.classList.remove('celebrate');
            generateQuestion(); 
        }, 1200);
    }

    function handleAnswer(selectedAnswer) {
        if (!gameActive) return;

        if (selectedAnswer === correctAnswer) {
            goals++;
            animatePenalty(true);
        } else {
            misses++;
            animatePenalty(false);
        }
        updateScore();
    }

    function resetGame() {
        goals = 0;
        misses = 0;
        updateScore();
        gameActive = false;
        gameScreen.classList.remove('active');
        gameScreen.style.display = 'none';
        menuSelection.style.display = 'flex';
        resetBallAndGoalkeeper();
    }

    resetButton.addEventListener('click', resetGame);
});