const fs = require('fs');
const path = require('path');

const errorHandler = (err, req, res, next) => {
    const errorLog = `[${new Date().toISOString()}] ERROR: ${err.stack}\n`;
    fs.appendFileSync(path.join(__dirname, '..', 'error_logs.txt'), errorLog);
    console.error('Error:', err.stack);

    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

    res.status(statusCode).json({
        status: 'error',
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
        timestamp: new Date().toISOString()
    });
};

module.exports = {
    errorHandler
};