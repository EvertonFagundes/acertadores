'use strict';

const fs = require('node:fs');
const path = require('node:path');

let photos = {};
try {
  const file = path.join(__dirname, 'player-photos.json');
  photos = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch {
  photos = {};
}

function getPlayerPhoto(id) {
  const entry = photos[id];
  if (!entry || !entry.photo) return null;
  return {
    title: entry.title || '',
    description: entry.description || '',
    url: entry.photo,
    page: entry.page || '',
  };
}

module.exports = {
  getPlayerPhoto,
  photoCount: Object.keys(photos).length,
};
