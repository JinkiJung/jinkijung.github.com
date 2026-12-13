import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Group, Vector3 } from 'three';
import { district } from '../src/components/endtoend/harborModels.ts';

test('both directions on both roads clear all district structures', () => {
  const land = new Group();
  const drive = district(land);
  drive(0);
  const lanes = new Map();
  for (const truck of land.children.filter(mesh => mesh.name === 'harbor-truck')) {
    const bounds = new Box3().setFromObject(truck);
    // Trucks traverse the entire district along X. Sweep the real vehicle
    // bounds across the road, excluding pavement and painted lines.
    bounds.min.x = -Infinity;
    bounds.max.x = Infinity;
    bounds.min.y = 0.67;
    lanes.set(truck.position.z, bounds);
  }
  assert.equal(lanes.size, 4);
  const triangle = new Box3();
  const vertex = new Vector3();
  for (const mesh of land.children.filter(mesh => mesh.name !== 'harbor-truck')) {
    const vertices = mesh.geometry.attributes.position;
    for (let i = 0; i < vertices.count; i += 3) {
      triangle.makeEmpty();
      for (let j = 0; j < 3; j++) {
        triangle.expandByPoint(vertex.fromBufferAttribute(vertices, i+j));
      }
      for (const [z, lane] of lanes) {
        if (lane.intersectsBox(triangle)) {
          assert.fail(`Obstacle at x=${triangle.min.x.toFixed(2)} on lane z=${z}`);
        }
      }
    }
  }
});
