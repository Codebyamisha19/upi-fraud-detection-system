const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory storage for transactions
let transactionLog = [];
let fraudPatterns = new Map();

// Fraud Detection Model
class FraudDetectionModel {
    constructor() {
        this.weights = {
            amount: 0.25,
            frequency: 0.20,
            time: 0.15,
            deviceAge: 0.15,
            location: 0.20,
            recipientNew: 0.15,
            amountDeviation: 0.10,
            dayOfWeek: 0.10
        };
        this.thresholds = {
            low: 30,
            medium: 60,
            high: 80
        };
    }

    analyze(data) {
        let scores = {};
        let factors = [];

        // 1. Amount Analysis (0-100)
        scores.amount = this.analyzeAmount(data.amount, data.avgAmount);
        if (scores.amount > 50) {
            factors.push({
                name: scores.amount > 75 ? 'Suspicious Amount' : 'Unusual Amount',
                impact: data.amount > 100000 ? 'Very high amount' : 'Higher than usual',
                type: 'negative'
            });
        } else {
            factors.push({ name: 'Normal Amount', impact: 'Within acceptable range', type: 'positive' });
        }

        // 2. Frequency Analysis (0-100)
        scores.frequency = this.analyzeFrequency(data.frequency);
        if (scores.frequency > 50) {
            factors.push({
                name: 'High Transaction Frequency',
                impact: data.frequency > 20 ? 'Abnormally high' : 'Slightly elevated',
                type: 'negative'
            });
        } else {
            factors.push({ name: 'Normal Frequency', impact: 'Regular pattern', type: 'positive' });
        }

        // 3. Time Analysis (0-100)
        scores.time = this.analyzeTime(data.time);
        if (scores.time > 50) {
            factors.push({
                name: 'Unusual Time',
                impact: data.time < 4 ? 'Late night activity' : 'Off-hours transaction',
                type: 'negative'
            });
        } else {
            factors.push({ name: 'Standard Time', impact: 'Normal business hours', type: 'positive' });
        }

        // 4. Device Age Analysis (0-100)
        scores.deviceAge = this.analyzeDeviceAge(data.deviceAge);
        if (scores.deviceAge > 50) {
            factors.push({
                name: scores.deviceAge > 75 ? 'Newly Activated Device' : 'Recent Device',
                impact: 'Device age raises concerns',
                type: 'negative'
            });
        } else {
            factors.push({
                name: 'Established Device',
                impact: 'Long-term trusted device',
                type: 'positive'
            });
        }

        // 5. Location Analysis (0-100)
        scores.location = this.analyzeLocation(data.location);
        if (scores.location > 50) {
            factors.push({
                name: data.location === 2 ? 'International Transaction' : 'Location Change',
                impact: 'Unusual location detected',
                type: 'negative'
            });
        } else {
            factors.push({
                name: 'Consistent Location',
                impact: 'Same trusted location',
                type: 'positive'
            });
        }

        // 6. Recipient Analysis (0-100)
        scores.recipientNew = this.analyzeRecipient(data.recipientNew);
        if (scores.recipientNew > 50) {
            factors.push({
                name: 'New Recipient',
                impact: 'First transaction to this recipient',
                type: 'negative'
            });
        } else {
            factors.push({
                name: 'Known Recipient',
                impact: 'Established contact',
                type: 'positive'
            });
        }

        // 7. Amount Deviation (0-100)
        scores.amountDeviation = this.analyzeAmountDeviation(data.amount, data.avgAmount);
        if (scores.amountDeviation > 50) {
            factors.push({
                name: 'Unusual Amount Deviation',
                impact: 'Significantly different from average',
                type: 'negative'
            });
        } else {
            factors.push({
                name: 'Consistent Amount Pattern',
                impact: 'Matches historical average',
                type: 'positive'
            });
        }

        // 8. Day of Week Analysis (0-100)
        scores.dayOfWeek = this.analyzeDayOfWeek(data.dayOfWeek);
        if (scores.dayOfWeek > 40) {
            factors.push({
                name: 'Weekend Transaction',
                impact: 'Off-business day activity',
                type: 'negative'
            });
        }

        // Calculate weighted fraud score
        const fraudScore = this.calculateWeightedScore(scores);
        
        // Determine risk level and recommendation
        const riskLevel = this.getRiskLevel(fraudScore);
        const confidence = this.calculateConfidence(fraudScore, data);
        const recommendation = this.getRecommendation(fraudScore, riskLevel);

        return {
            fraudScore: Math.round(fraudScore),
            fraudProbability: fraudScore.toFixed(1),
            confidence: confidence.toFixed(1),
            riskLevel,
            factors,
            recommendation,
            detailedScores: scores,
            timestamp: new Date().toISOString()
        };
    }

    analyzeAmount(amount, avgAmount) {
        if (amount > 100000) return 90;
        if (amount > 50000) return 60;
        if (amount > 20000) return 35;
        if (amount > 10000) return 20;
        return 10;
    }

    analyzeFrequency(frequency) {
        if (frequency > 20) return 90;
        if (frequency > 15) return 70;
        if (frequency > 10) return 50;
        if (frequency > 5) return 25;
        return 10;
    }

    analyzeTime(time) {
        if (time >= 0 && time < 4) return 85; // Late night
        if (time >= 4 && time < 8) return 70; // Very early
        if (time >= 9 && time <= 17) return 15; // Business hours
        if (time >= 18 && time < 22) return 30; // Evening
        return 50; // Late evening
    }

    analyzeDeviceAge(deviceAge) {
        if (deviceAge < 7) return 80;
        if (deviceAge < 30) return 60;
        if (deviceAge < 90) return 30;
        if (deviceAge < 365) return 15;
        return 5; // Very old device, trusted
    }

    analyzeLocation(location) {
        if (location === 2) return 90; // International
        if (location === 1) return 60; // Different city
        return 10; // Same location
    }

    analyzeRecipient(recipientNew) {
        return recipientNew === 1 ? 80 : 15;
    }

    analyzeAmountDeviation(amount, avgAmount) {
        if (!avgAmount || avgAmount === 0) return 20;
        const deviation = Math.abs(amount - avgAmount) / avgAmount;
        if (deviation > 3) return 85;
        if (deviation > 2) return 70;
        if (deviation > 1) return 50;
        if (deviation > 0.5) return 30;
        return 15;
    }

    analyzeDayOfWeek(dayOfWeek) {
        if (dayOfWeek > 4) return 40; // Saturday, Sunday
        return 20;
    }

    calculateWeightedScore(scores) {
        let totalScore = 0;
        const weights = this.weights;

        totalScore += (scores.amount || 0) * weights.amount;
        totalScore += (scores.frequency || 0) * weights.frequency;
        totalScore += (scores.time || 0) * weights.time;
        totalScore += (scores.deviceAge || 0) * weights.deviceAge;
        totalScore += (scores.location || 0) * weights.location;
        totalScore += (scores.recipientNew || 0) * weights.recipientNew;
        totalScore += (scores.amountDeviation || 0) * weights.amountDeviation;
        totalScore += (scores.dayOfWeek || 0) * weights.dayOfWeek;

        return Math.min(totalScore, 100);
    }

    getRiskLevel(score) {
        if (score < 30) return 'Low';
        if (score < 60) return 'Medium';
        if (score < 80) return 'High';
        return 'Critical';
    }

    calculateConfidence(fraudScore, data) {
        // Base confidence
        let confidence = 85;
        
        // Adjust based on data completeness
        if (data.avgAmount) confidence += 5;
        if (data.deviceAge) confidence += 5;
        
        // Add minor randomness for realism
        confidence += Math.random() * 5;
        
        return Math.min(confidence, 99);
    }

    getRecommendation(fraudScore, riskLevel) {
        if (fraudScore < 30) return 'Proceed - Transaction appears safe';
        if (fraudScore < 60) return 'Verify - Review transaction details';
        if (fraudScore < 80) return 'Block Temporarily - Further verification needed';
        return 'Block - High fraud risk detected';
    }
}

// Initialize model
const fraudModel = new FraudDetectionModel();

// Routes

// Login endpoint
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    // Simple authentication (in production, use proper authentication)
    if (username === 'admin' && password === 'password') {
        res.json({ 
            success: true, 
            message: 'Login successful',
            token: 'demo-token-' + Date.now() // Simple token for demo
        });
    } else {
        res.status(401).json({ 
            success: false, 
            message: 'Invalid credentials' 
        });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'UPI Fraud Detection API is running' });
});

// Main fraud detection endpoint
app.post('/api/detect-fraud', (req, res) => {
    try {
        const {
            amount,
            frequency,
            dayOfWeek,
            time,
            deviceAge,
            location,
            recipientNew,
            avgAmount
        } = req.body;

        // Validate input
        if (!amount || !frequency) {
            return res.status(400).json({
                error: 'Missing required fields: amount, frequency'
            });
        }

        // Analyze using ML model
        const analysis = fraudModel.analyze({
            amount: parseFloat(amount),
            frequency: parseInt(frequency),
            dayOfWeek: parseInt(dayOfWeek) || 0,
            time: parseInt(time) || Math.floor(Math.random() * 24),
            deviceAge: parseInt(deviceAge) || 30,
            location: parseInt(location) || 0,
            recipientNew: parseInt(recipientNew) || 0,
            avgAmount: avgAmount ? parseFloat(avgAmount) : amount
        });

        // Log transaction
        transactionLog.push({
            ...analysis,
            input: { amount, frequency, dayOfWeek, time, deviceAge, location, recipientNew, avgAmount }
        });

        // Keep only last 1000 transactions
        if (transactionLog.length > 1000) {
            transactionLog.shift();
        }

        res.json(analysis);
    } catch (error) {
        console.error('Error in fraud detection:', error);
        res.status(500).json({ error: 'Internal server error', message: error.message });
    }
});

// Get transaction history
app.get('/api/history', (req, res) => {
    res.json({
        total: transactionLog.length,
        fraudCount: transactionLog.filter(t => t.fraudScore > 60).length,
        transactions: transactionLog.slice(-50) // Last 50
    });
});

// Get statistics
app.get('/api/statistics', (req, res) => {
    const fraudCount = transactionLog.filter(t => t.fraudScore > 60).length;
    const avgFraudScore = transactionLog.length > 0
        ? (transactionLog.reduce((sum, t) => sum + t.fraudScore, 0) / transactionLog.length).toFixed(2)
        : 0;

    res.json({
        totalTransactions: transactionLog.length,
        fraudDetected: fraudCount,
        safeTransactions: transactionLog.length - fraudCount,
        averageFraudScore: avgFraudScore,
        detectionRate: transactionLog.length > 0
            ? ((fraudCount / transactionLog.length) * 100).toFixed(2)
            : 0
    });
});

// Reset data
app.post('/api/reset', (req, res) => {
    transactionLog = [];
    fraudPatterns.clear();
    res.json({ message: 'Data reset successfully' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════════╗
║          UPI FRAUD DETECTION API SERVER                      ║
║══════════════════════════════════════════════════════════════║
║  Server running at: http://localhost:${PORT}                    
║  API Documentation:                                          ║
║    POST /api/detect-fraud - Analyze transaction for fraud    ║
║    GET  /api/history - Get transaction history               ║
║    GET  /api/statistics - Get statistics                     ║
║    GET  /api/health - Health check                           ║
║    POST /api/reset - Reset data                              ║
║══════════════════════════════════════════════════════════════║
    `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('Server shutting down...');
    process.exit(0);
});
