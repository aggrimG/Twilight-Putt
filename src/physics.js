import * as CANNON from 'cannon-es';

export const BALL_RADIUS = 0.18;

/**
 * Initializes the cannon-es physics world with calibrated materials and contact rules
 * for realistic rolling, lively bank shots, and bouncy pinball bumpers.
 */
export function createPhysicsWorld() {
  const world = new CANNON.World();
  world.gravity.set(0, -16, 0);
  // NaiveBroadphase avoids SAPBroadphase's stale dirty/AABB bug when switching levels or rotating static walls
  world.broadphase = new CANNON.NaiveBroadphase();
  world.solver.iterations = 24;
  world.allowSleep = false;

  const materials = {
    ball: new CANNON.Material('ball'),
    turf: new CANNON.Material('turf'),
    wall: new CANNON.Material('wall'),
    bumper: new CANNON.Material('bumper'),
    metal: new CANNON.Material('metal'),
  };

  world.addContactMaterial(
    new CANNON.ContactMaterial(materials.ball, materials.turf, {
      friction: 0.08,
      restitution: 0.28,
    })
  );

  world.addContactMaterial(
    new CANNON.ContactMaterial(materials.ball, materials.wall, {
      friction: 0.06,
      restitution: 0.78,
    })
  );

  world.addContactMaterial(
    new CANNON.ContactMaterial(materials.ball, materials.bumper, {
      friction: 0.03,
      restitution: 1.05,
    })
  );

  world.addContactMaterial(
    new CANNON.ContactMaterial(materials.ball, materials.metal, {
      friction: 0.12,
      restitution: 0.72,
    })
  );

  // Golf ball rigid body
  const ballBody = new CANNON.Body({
    mass: 1,
    shape: new CANNON.Sphere(BALL_RADIUS),
    material: materials.ball,
    linearDamping: 0.02,
    angularDamping: 0.05,
  });
  world.addBody(ballBody);

  return {
    world,
    materials,
    ballBody,
  };
}
