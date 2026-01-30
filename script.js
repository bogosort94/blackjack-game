/* 
 * BlackJack Game Logic
 */

// --- State Variables ---
let deck = [];
let playerHand = [];
let dealerHand = [];
let gameActive = false;
let message = "";

// --- Configuration ---
const SUITS = [
    { name: 'Hearts', symbol: '♥', color: 'red' },
    { name: 'Diamonds', symbol: '♦', color: 'red' },
    { name: 'Clubs', symbol: '♣', color: 'black' },
    { name: 'Spades', symbol: '♠', color: 'black' }
];

const VALUES = [
    { name: '2', val: 2 },
    { name: '3', val: 3 },
    { name: '4', val: 4 },
    { name: '5', val: 5 },
    { name: '6', val: 6 },
    { name: '7', val: 7 },
    { name: '8', val: 8 },
    { name: '9', val: 9 },
    { name: '10', val: 10 },
    { name: 'J', val: 10 },
    { name: 'Q', val: 10 },
    { name: 'K', val: 10 },
    { name: 'A', val: 11 } // Logic handles A as 1 or 11 dinamically
];

// --- DOM Elements ---
const dealerHandEl = document.getElementById('dealer-hand');
const playerHandEl = document.getElementById('player-hand');
const dealerScoreEl = document.getElementById('dealer-score');
const playerScoreEl = document.getElementById('player-score');
const messageEl = document.getElementById('game-status');
const dealBtn = document.getElementById('deal-btn');
const hitBtn = document.getElementById('hit-btn');
const standBtn = document.getElementById('stand-btn');

// --- Core Functions ---

function createDeck() {
    let newDeck = [];
    for (let suit of SUITS) {
        for (let value of VALUES) {
            newDeck.push({
                suit: suit.name,
                symbol: suit.symbol,
                color: suit.color,
                name: value.name,
                value: value.val
            });
        }
    }
    return newDeck;
}

function shuffleDeck(deckToShuffle) {
    for (let i = deckToShuffle.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deckToShuffle[i], deckToShuffle[j]] = [deckToShuffle[j], deckToShuffle[i]];
    }
}

function getHandValue(hand) {
    let value = 0;
    let aces = 0;

    for (let card of hand) {
        value += card.value;
        if (card.name === 'A') aces++;
    }

    while (value > 21 && aces > 0) {
        value -= 10;
        aces--;
    }

    return value;
}

// --- UI Functions ---

function renderCard(card, isHidden = false) {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'card';

    if (isHidden) {
        cardDiv.classList.add('hidden');
    } else {
        if (card.color === 'red') {
            cardDiv.classList.add('red');
        }
        // Top-left corner
        const topDiv = document.createElement('div');
        topDiv.style.position = 'absolute';
        topDiv.style.top = '5px';
        topDiv.style.left = '5px';
        topDiv.style.fontSize = '0.8rem';
        topDiv.innerHTML = `${card.name}<br>${card.symbol}`;

        // Center big symbol
        const centerDiv = document.createElement('div');
        centerDiv.style.fontSize = '2rem';
        centerDiv.innerHTML = card.symbol;

        // Bottom-right corner (inverted)
        const bottomDiv = document.createElement('div');
        bottomDiv.style.position = 'absolute';
        bottomDiv.style.bottom = '5px';
        bottomDiv.style.right = '5px';
        bottomDiv.style.fontSize = '0.8rem';
        bottomDiv.style.transform = 'rotate(180deg)';
        bottomDiv.innerHTML = `${card.name}<br>${card.symbol}`;

        cardDiv.appendChild(topDiv);
        cardDiv.appendChild(centerDiv);
        cardDiv.appendChild(bottomDiv);
    }
    return cardDiv;
}

function updateUI(showDealerHidden = false) {
    // Render Player Hand
    playerHandEl.innerHTML = '';
    playerHand.forEach(card => {
        playerHandEl.appendChild(renderCard(card));
    });
    const pScore = getHandValue(playerHand);
    playerScoreEl.textContent = pScore;

    // Render Dealer Hand
    dealerHandEl.innerHTML = '';
    dealerHand.forEach((card, index) => {
        if (index === 0 && !showDealerHidden) {
            dealerHandEl.appendChild(renderCard(card, true));
        } else {
            dealerHandEl.appendChild(renderCard(card));
        }
    });

    if (showDealerHidden) {
        dealerScoreEl.textContent = getHandValue(dealerHand);
    } else {
        // Show value of only the visible card? 
        // Typically casinos don't show dealer score until end, usually just show '?' or visible card value.
        // Let's show visible card value for user friendliness
        if (dealerHand.length > 0) {
            // Assuming 2nd card is face up logic (actually standard is 1 down 1 up)
            // In my loop, index 0 is hidden. index 1 is visible.
            // But let's check length.
            if (dealerHand.length > 1) {
                // Calculate value of visible cards only logic or just leave as "?" for now
                // or calculate full value minus the hidden card roughly?
                // Let's just show '?' for simplicity or the partial sum. 
                // Simpler: Just "?"
                dealerScoreEl.textContent = "?";
            }
        } else {
            dealerScoreEl.textContent = "0";
        }
    }

    messageEl.textContent = message;
}

// --- Game Flow ---

function startNewGame() {
    deck = createDeck();
    shuffleDeck(deck);
    playerHand = [];
    dealerHand = [];
    gameActive = true;
    message = "Good Luck!";

    // Deal initial cards
    // Order: Player, Dealer, Player, Dealer (Hidden)
    playerHand.push(deck.pop());
    dealerHand.push(deck.pop()); // Hidden one usually dealt first or second, physically differs. 
    // Let's just push straightforwardly. 
    // We'll treat index 0 of dealerHand as the hidden card.

    playerHand.push(deck.pop());
    dealerHand.push(deck.pop());

    // Check for immediate Blackjack
    const pScore = getHandValue(playerHand);
    const dScore = getHandValue(dealerHand);

    updateUI(false);

    if (pScore === 21) {
        if (dScore === 21) {
            endGame("Push! Both have Blackjack.", false); // false = dealer red? just neutral
        } else {
            endGame("Blackjack! You Win!", true);
        }
    } else {
        dealBtn.disabled = true;
        hitBtn.disabled = false;
        standBtn.disabled = false;
        dealBtn.classList.add('disabled-look'); // Optional simple style class if needed or just use built-in disabled
    }
}

function hit() {
    if (!gameActive) return;

    playerHand.push(deck.pop());
    updateUI(false);

    const score = getHandValue(playerHand);
    if (score > 21) {
        endGame("Bust! You went over 21.", false);
    }
}

function stand() {
    if (!gameActive) return;

    // Dealer turn
    // Flip card
    updateUI(true);

    let dScore = getHandValue(dealerHand);

    // Dealer hits on soft 17? Standard rule often: Dealer stands on 17. 
    // Let's implement: Dealer must draw to 16 and stand on all 17s.

    const playDealer = () => {
        if (dScore < 17) {
            setTimeout(() => {
                dealerHand.push(deck.pop());
                dScore = getHandValue(dealerHand);
                updateUI(true);
                playDealer();
            }, 800); // Simple delay for visual suspense
        } else {
            determineWinner(dScore);
        }
    };

    playDealer();
}

function determineWinner(dScore) {
    const pScore = getHandValue(playerHand);

    if (dScore > 21) {
        endGame("Dealer Busts! You Win!", true);
    } else if (dScore > pScore) {
        endGame("Dealer Wins!", false);
    } else if (pScore > dScore) {
        endGame("You Win!", true);
    } else {
        endGame("Push!", null);
    }
}

function endGame(msg, playerWon) {
    gameActive = false;
    message = msg;

    // Show full dealer hand
    updateUI(true);

    dealBtn.disabled = false;
    hitBtn.disabled = true;
    standBtn.disabled = true;

    // Optional: Visual styling on message
    if (playerWon === true) {
        messageEl.style.color = "#4ade80"; // Green
    } else if (playerWon === false) {
        messageEl.style.color = "#ef4444"; // Red
    } else {
        messageEl.style.color = "#fff";
    }
}

// --- Init ---
hitBtn.disabled = true;
standBtn.disabled = true;

dealBtn.addEventListener('click', startNewGame);
hitBtn.addEventListener('click', hit);
standBtn.addEventListener('click', stand);

// Initial empty state render
updateUI(false);
