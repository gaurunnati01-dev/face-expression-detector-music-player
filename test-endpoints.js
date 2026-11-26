const http = require('http');
const app = require('./src/app');
const server = http.createServer(app);

server.listen(3001, async () => {
  const fetch = (url) => new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, body: d, len: d.length }));
    }).on('error', reject);
  });

  try {
    // Test 1: Home page
    const home = await fetch('http://localhost:3001/');
    console.log('GET /               ', home.status === 200 ? 'OK' : 'FAIL', home.len, 'bytes');

    // Test 2: Preview resolve (critical new endpoint)
    const prev = await fetch('http://localhost:3001/api/music/preview?title=Kesariya&artist=Arijit+Singh');
    const prevData = JSON.parse(prev.body);
    console.log('GET /api/music/preview', prev.status === 200 ? 'OK' : 'FAIL');
    if (prevData.success && prevData.track) {
      console.log('  -> Track:', prevData.track.title, 'by', prevData.track.artist);
      console.log('  -> Audio:', prevData.track.audioUrl ? prevData.track.audioUrl.substring(0,70)+'...' : 'MISSING!');
    } else {
      console.log('  -> Result:', JSON.stringify(prevData).substring(0,120));
    }

    // Test 3: Preview for Kun Faya Kun
    const prev2 = await fetch('http://localhost:3001/api/music/preview?title=Kun+Faya+Kun&artist=A.R.+Rahman');
    const prevData2 = JSON.parse(prev2.body);
    if (prevData2.success && prevData2.track) {
      console.log('  -> Kun Faya Kun audio:', prevData2.track.audioUrl ? 'YES ('+prevData2.track.audioUrl.substring(0,50)+'...)' : 'MISSING!');
    }

    // Test 4: Search
    const search = await fetch('http://localhost:3001/api/music/search?q=Dheeme+Dheeme+Tony+Kakkar&limit=3');
    const searchData = JSON.parse(search.body);
    console.log('GET /api/music/search ', search.status === 200 ? 'OK' : 'FAIL', searchData.count, 'results');
    if (searchData.songs && searchData.songs[0]) {
      console.log('  -> First:', searchData.songs[0].title, '|', searchData.songs[0].audioUrl ? 'Has audio URL' : 'NO AUDIO URL!');
    }

    // Test 5: Explore
    const explore = await fetch('http://localhost:3001/api/music/explore?category=bollywood&limit=5');
    const exploreData = JSON.parse(explore.body);
    console.log('GET /api/music/explore', explore.status === 200 ? 'OK' : 'FAIL', exploreData.count, 'results');

    // Test 6: Mood
    const mood = await fetch('http://localhost:3001/api/music/mood/sad');
    const moodData = JSON.parse(mood.body);
    console.log('GET /api/music/mood/sad', mood.status === 200 ? 'OK' : 'FAIL', moodData.count, 'results');

    console.log('\nAll checks done!');
  } catch(e) {
    console.error('Test error:', e.message);
  } finally {
    server.close();
    process.exit(0);
  }
});
