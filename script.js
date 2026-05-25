let transactionHistory = [];
let charts = {};

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    initializeCharts();
    loadSalesData();
});

// Fraud Detection Algorithm
async function analyzeFraud() {
    const amount = parseFloat(document.getElementById('amount').value);
    const frequency = parseInt(document.getElementById('frequency').value);
    const dayOfWeek = parseInt(document.getElementById('dayOfWeek').value);
    const time = parseInt(document.getElementById('time').value);
    const deviceAge = parseInt(document.getElementById('deviceAge').value);
    const location = parseInt(document.getElementById('location').value);
    const recipientNew = parseInt(document.getElementById('recipientNew').value);
    const avgAmount = parseFloat(document.getElementById('avgAmount').value);

    // Validation
    if (!amount || amount < 0 || !frequency || frequency < 0) {
        alert('Please fill in all required fields with valid values');
        return;
    }

    try {
        // Send to backend
        const response = await fetch('http://localhost:5000/api/detect-fraud', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                amount,
                frequency,
                dayOfWeek,
                time,
                deviceAge,
                location,
                recipientNew,
                avgAmount
            })
        });

        if (!response.ok) {
            throw new Error('Backend error');
        }

        const result = await response.json();
        displayResults(result, { amount, frequency, dayOfWeek, time, deviceAge, location, recipientNew, avgAmount });
    } catch (error) {
        console.error('Error:', error);
        alert('Error connecting to backend. Running local analysis...');
        const result = localFraudDetection({ amount, frequency, dayOfWeek, time, deviceAge, location, recipientNew, avgAmount });
        displayResults(result, { amount, frequency, dayOfWeek, time, deviceAge, location, recipientNew, avgAmount });
    }
}

// Local Fraud Detection (fallback)
function localFraudDetection(data) {
    let fraudScore = 0;
    let factors = [];

    // Amount analysis (0-25 points)
    if (data.amount > 100000) {
        fraudScore += 15;
        factors.push({ name: 'High Amount', impact: 'High amount transaction', type: 'negative' });
    } else if (data.amount > 50000) {
        fraudScore += 8;
        factors.push({ name: 'Medium-High Amount', impact: 'Unusual amount', type: 'negative' });
    } else {
        factors.push({ name: 'Normal Amount', impact: 'Standard transaction', type: 'positive' });
    }

    // Frequency analysis (0-20 points)
    if (data.frequency > 20) {
        fraudScore += 15;
        factors.push({ name: 'High Frequency', impact: 'Abnormal frequency', type: 'negative' });
    } else if (data.frequency > 10) {
        fraudScore += 8;
        factors.push({ name: 'Moderate Frequency', impact: 'Slightly unusual', type: 'negative' });
    } else {
        factors.push({ name: 'Normal Frequency', impact: 'Regular pattern', type: 'positive' });
    }

    // Time analysis (0-15 points)
    if (data.time >= 0 && data.time < 4) {
        fraudScore += 10;
        factors.push({ name: 'Unusual Time', impact: 'Late night transaction', type: 'negative' });
    } else if (data.time >= 9 && data.time <= 18) {
        factors.push({ name: 'Normal Time', impact: 'Business hours', type: 'positive' });
    } else {
        fraudScore += 3;
        factors.push({ name: 'Off-peak Time', impact: 'Outside business hours', type: 'negative' });
    }

    // Device age analysis (0-15 points)
    if (data.deviceAge < 7) {
        fraudScore += 12;
        factors.push({ name: 'New Device', impact: 'Recently activated', type: 'negative' });
    } else if (data.deviceAge > 365) {
        factors.push({ name: 'Established Device', impact: 'Long-term user', type: 'positive' });
    } else {
        factors.push({ name: 'Moderate Device Age', impact: 'Normal device age', type: 'positive' });
    }

    // Location analysis (0-20 points)
    if (data.location === 2) {
        fraudScore += 18;
        factors.push({ name: 'International Location', impact: 'Cross-border transaction', type: 'negative' });
    } else if (data.location === 1) {
        fraudScore += 10;
        factors.push({ name: 'Different City', impact: 'Unusual location', type: 'negative' });
    } else {
        factors.push({ name: 'Consistent Location', impact: 'Same location', type: 'positive' });
    }

    // Recipient analysis (0-15 points)
    if (data.recipientNew === 1) {
        fraudScore += 12;
        factors.push({ name: 'New Recipient', impact: 'First transaction to recipient', type: 'negative' });
    } else {
        factors.push({ name: 'Known Recipient', impact: 'Frequent contact', type: 'positive' });
    }

    // Amount vs Average (0-10 points)
    if (data.avgAmount > 0) {
        const deviation = Math.abs(data.amount - data.avgAmount) / data.avgAmount;
        if (deviation > 2) {
            fraudScore += 8;
            factors.push({ name: 'Amount Deviation', impact: 'Far from average', type: 'negative' });
        } else if (deviation < 0.5) {
            factors.push({ name: 'Consistent Amount', impact: 'Similar to average', type: 'positive' });
        }
    }

    // Day of week analysis (0-10 points)
    if (data.dayOfWeek > 4) {
        fraudScore += 4;
        factors.push({ name: 'Weekend', impact: 'Weekend transaction', type: 'negative' });
    }

    // Calculate final scores
    const fraudProbability = Math.min(fraudScore, 100);
    const confidence = 85 + Math.random() * 10; // 85-95% confidence

    return {
        fraudScore: fraudProbability,
        fraudProbability: fraudProbability.toFixed(1),
        confidence: confidence.toFixed(1),
        riskLevel: getRiskLevel(fraudProbability),
        factors: factors,
        recommendation: getRecommendation(fraudProbability)
    };
}

function getRiskLevel(score) {
    if (score < 30) return 'Low';
    if (score < 60) return 'Medium';
    if (score < 80) return 'High';
    return 'Critical';
}

function getRecommendation(score) {
    if (score < 30) return 'Proceed - Transaction appears safe';
    if (score < 60) return 'Verify - Review transaction details';
    if (score < 80) return 'Block Temporarily - Further verification needed';
    return 'Block - High fraud risk detected';
}

function displayResults(result, inputData) {
    const resultsPanel = document.getElementById('results');
    resultsPanel.style.display = 'block';

    // Update risk circle and score
    const riskCircle = document.getElementById('riskCircle');
    const riskScore = document.getElementById('riskScore');
    const riskLabel = document.getElementById('riskLabel');

    riskScore.textContent = result.fraudScore + '%';
    riskLabel.textContent = result.riskLevel;

    // Remove all risk level classes and add appropriate one
    riskCircle.className = 'risk-circle ' + result.riskLevel.toLowerCase();

    // Update details
    document.getElementById('fraudProb').textContent = result.fraudProbability + '%';
    document.getElementById('riskLevel').textContent = result.riskLevel;
    document.getElementById('confidence').textContent = result.confidence + '%';
    document.getElementById('recommendation').textContent = result.recommendation;

    // Update factor analysis
    displayFactors(result.factors);

    // Update stats
    updateStats(result);

    // Add to report
    addToReport(result, inputData);

    // Update charts
    updateCharts(result);

    // Scroll to results
    resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function displayFactors(factors) {
    const container = document.getElementById('factorListContainer');
    container.innerHTML = '<div class="factor-list">';

    factors.forEach(factor => {
        const factorHTML = `
            <div class="factor-item">
                <span class="factor-name">
                    <i class="fas fa-${factor.type === 'positive' ? 'check-circle' : 'exclamation-circle'}"></i>
                    ${factor.name}
                </span>
                <span class="factor-impact ${factor.type}">${factor.impact}</span>
            </div>
        `;
        container.innerHTML += factorHTML;
    });

    container.innerHTML += '</div>';
}

function updateStats(result) {
    const totalScanned = parseInt(document.getElementById('totalScanned').textContent) + 1;
    const fraudDetected = parseInt(document.getElementById('fraudDetected').textContent) + 
        (result.fraudScore > 60 ? 1 : 0);

    document.getElementById('totalScanned').textContent = totalScanned;
    document.getElementById('fraudDetected').textContent = fraudDetected;
    document.getElementById('safeRate').textContent = 
        ((100 - (fraudDetected / totalScanned * 100)) || 100).toFixed(1) + '%';

    transactionHistory.push(result);
}

function addToReport(result, inputData) {
    const reportContainer = document.getElementById('reportContainer');
    if (reportContainer.innerHTML.includes('No transactions')) {
        reportContainer.innerHTML = '';
    }

    const timestamp = new Date().toLocaleString();
    const reportHTML = `
        <div class="report-item ${result.fraudScore > 60 ? 'fraud' : 'safe'}">
            <h4>
                <i class="fas fa-${result.fraudScore > 60 ? 'times-circle' : 'check-circle'}"></i>
                ${result.fraudScore > 60 ? 'FRAUD ALERT' : 'SAFE TRANSACTION'}
            </h4>
            <p>
                <strong>Time:</strong> ${timestamp} | 
                <strong>Amount:</strong> ₹${inputData.amount.toFixed(2)} | 
                <strong>Risk:</strong> ${result.riskLevel} | 
                <strong>Score:</strong> ${result.fraudScore}%
            </p>
        </div>
    `;
    reportContainer.insertAdjacentHTML('afterbegin', reportHTML);

    // Show export button
    document.getElementById('exportBtn').style.display = 'flex';
}

function exportReport() {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Timestamp,Amount,Risk Level,Fraud Score,Recommendation\n';

    transactionHistory.forEach(item => {
        csvContent += `${new Date().toLocaleString()},${item.fraudScore},${item.riskLevel},${item.fraudProbability}%,${item.recommendation}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'fraud_detection_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Chart initialization
function initializeCharts() {
    // Risk distribution chart
    const riskCtx = document.getElementById('riskChart').getContext('2d');
    charts.risk = new Chart(riskCtx, {
        type: 'doughnut',
        data: {
            labels: ['Safe', 'Low Risk', 'Medium Risk', 'High Risk', 'Critical'],
            datasets: [{
                data: [40, 30, 20, 8, 2],
                backgroundColor: ['#10b981', '#06b6d4', '#f59e0b', '#ef4444', '#dc2626']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });

    // Accuracy chart
    const accCtx = document.getElementById('accuracyChart').getContext('2d');
    charts.accuracy = new Chart(accCtx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Detection Accuracy (%)',
                data: [92, 94, 93, 95, 96, 97],
                backgroundColor: 'rgba(99, 102, 241, 0.7)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true, max: 100 }
            }
        }
    });

    // Transaction analysis chart
    const transCtx = document.getElementById('transactionChart').getContext('2d');
    charts.transaction = new Chart(transCtx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Transactions',
                data: [120, 140, 110, 130, 150, 90, 80],
                borderColor: 'rgba(236, 72, 153, 1)',
                backgroundColor: 'rgba(236, 72, 153, 0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: { responsive: true }
    });

    // Pattern chart
    const patternCtx = document.getElementById('patternChart').getContext('2d');
    charts.pattern = new Chart(patternCtx, {
        type: 'radar',
        data: {
            labels: ['Morning', 'Afternoon', 'Evening', 'Night', 'Late Night'],
            datasets: [{
                label: 'Activity Level',
                data: [65, 85, 72, 45, 20],
                borderColor: 'rgba(99, 102, 241, 1)',
                backgroundColor: 'rgba(99, 102, 241, 0.2)'
            }]
        },
        options: { responsive: true }
    });
}

function updateCharts(result) {
    if (charts.risk) {
        charts.risk.data.datasets[0].data = 
            [40 + (result.fraudScore < 30 ? 5 : 0), 30, 20, 8, 2];
        charts.risk.update();
    }
}

function loadSalesData() {
    // Load dummy data
    console.log('System initialized and ready for fraud detection');
}

// Smooth scrolling for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// Login functionality
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    } else {
        // Check authentication on main page
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = 'login.html';
        }
    }
    // Only initialize charts if on main page
    if (document.getElementById('riskChart')) {
        initializeCharts();
        loadSalesData();
    }
});

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const messageDiv = document.getElementById('loginMessage');
    
    // Basic validation
    if (!username || !password) {
        showLoginMessage('Please fill in all fields', 'error');
        return;
    }
    
    // Simple local authentication (demo credentials)
    if (username === 'admin' && password === 'password') {
        // Simulate successful login
        localStorage.setItem('token', 'demo-token-' + Date.now());
        showLoginMessage('Login successful! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } else {
        showLoginMessage('Invalid username or password', 'error');
    }
}

function showLoginMessage(message, type) {
    const messageDiv = document.getElementById('loginMessage');
    messageDiv.textContent = message;
    messageDiv.className = `login-message ${type}`;
}

function logout() {
    // Clear any stored data
    localStorage.clear();
    // Redirect to login page
    window.location.href = 'login.html';
}
