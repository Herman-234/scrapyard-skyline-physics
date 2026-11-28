'use strict';
/* Scrapyard Skyline — screenshot staging. ?shot=1|2|3 builds a fixed scene
   with the game's own API and steps the physics, so a headless browser
   captures a real render of real gameplay. No shot param = normal play. */
(function () {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot || !window.Skyline) return;
  const S = window.Skyline;
  const W = S.W, GY = S.world.groundY;
  document.getElementById('help').style.display = 'none';

  function stepN(n) { for (let i = 0; i < n; i++) S.step(); }

  if (shot === '1') {
    // Cover: built parts in motion + toolbar + a finished construction.
    S.clearYard();
    S.spawnTower(200, GY, 8);
    S.spawnTower(1060, GY, 6);
    S.spawnBridge();
    S.spawnCar(430, GY - 40);
    S.placePart('balloon', 700, 420);
    S.placePart('balloon', 760, 380);
    S.placePart('crate', 730, 500);
    S.placePart('flag', 200, GY - 8 * 46 - 30);
    S.placePart('beam', 500, 300);
    S.placePart('plank', 560, 250);
    S.placePart('wheel', 620, 200);
    stepN(70);
    S.render();
  } else if (shot === '2') {
    // Mid-collapse: a tall tower takes a quake, then a bomb.
    S.clearYard();
    S.spawnTower(640, GY, 10);
    S.spawnTower(300, GY, 5);
    S.spawnCar(950, GY - 40);
    S.placePart('crate', 640, GY - 10 * 46 - 40);
    S.placePart('flag', 640, GY - 10 * 46 - 90);
    stepN(30);
    S.quake();
    stepN(25);
    S.bomb(640, GY - 300);
    stepN(30);
    S.render();
  } else if (shot === '3') {
    // Vehicle mid-flight off a ramp + toolbar + the player's construction.
    S.clearYard();
    S.spawnTower(1050, GY, 7);
    S.placePart('flag', 1050, GY - 7 * 46 - 30);
    S.placePart('ramp', 300, GY - 30);
    S.placePart('ramp', 430, GY - 60);
    S.spawnCar(180, GY - 40);
    S.placePart('rocket', 180, GY - 90);
    S.placePart('balloon', 800, 300);
    S.placePart('balloon', 850, 340);
    S.placePart('crate', 825, 430);
    S.spawnBridge();
    stepN(95);
    S.render();
  }
})();
