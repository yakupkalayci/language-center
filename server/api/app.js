var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const cors = require('cors');
require('dotenv').config();

var app = express();
app.disable('x-powered-by');

// Ters proxy (nginx, load balancer) arkasında gerçek istemci IP'si X-Forwarded-For'dan
// okunur; aksi halde rate limit tüm kullanıcıları tek IP sayar. Örn: TRUST_PROXY=1
if (process.env.TRUST_PROXY) {
  const hops = Number(process.env.TRUST_PROXY);
  app.set('trust proxy', Number.isNaN(hops) ? process.env.TRUST_PROXY : hops);
}

// CORS
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Origin göndermeyen istemciler (mobil uygulama, sunucu-sunucu) CORS'tan etkilenmez.
    // İzinsiz tarayıcı kaynaklarına CORS başlığı eklenmez; tarayıcı yanıtı engeller.
    callback(null, !origin || allowedOrigins.includes(origin));
  },
  credentials: true,
}));


app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', require('./routes/index'));

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler: API olduğu için her zaman JSON döner (view engine yok).
app.use(function(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  if (res.headersSent) return next(err);

  const isDev = req.app.get('env') === 'development';
  res.status(status).json({
    status: 'error',
    code: status,
    error: {
      title: status === 404 ? 'Bulunamadı' : status < 500 ? 'Hatalı istek' : 'Sunucu hatası',
      // 4xx mesajları (ör. bozuk JSON) güvenli; 5xx ayrıntıları yalnızca geliştirmede.
      description: status < 500 || isDev ? err.message : 'Beklenmeyen bir hata oluştu.',
    },
  });
});

module.exports = app;
