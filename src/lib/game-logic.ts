import { BUBBLE_COLORS, BUBBLE_DIAMETER, BUBBLE_RADIUS, GRID_COLS, GRID_ROWS } from './constants';
import type { Bubble } from './types';

export const getPixelCoordinates = (row: number, col: number): { x: number; y: number } => {
  const x = col * BUBBLE_DIAMETER + (row % 2 === 1 ? BUBBLE_RADIUS : 0);
  const y = row * BUBBLE_DIAMETER * 0.866; // Using 0.866 for vertical distance in hex grid
  return { x: x + BUBBLE_RADIUS, y: y + BUBBLE_RADIUS };
};

export const getRandomColor = (existingBubbles: Bubble[]): string => {
  const distinctColors = [...new Set(existingBubbles.map(b => b.color))];
  if (distinctColors.length === 0) {
    return BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
  }
  return distinctColors[Math.floor(Math.random() * distinctColors.length)];
};

export const generateInitialBubbles = (startY?: number): Bubble[] => {
  const bubbles: Bubble[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < (row % 2 === 0 ? GRID_COLS : GRID_COLS - 1); col++) {
      const { x, y } = getPixelCoordinates(row, col);
      bubbles.push({
        id: `r${row}c${col}`,
        x,
        y: startY !== undefined ? startY : y,
        color: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
        gridRow: row,
        gridCol: col,
      });
    }
  }
  return bubbles;
};

export const snapBubble = (shootingBubble: Bubble, existingBubbles: Bubble[]): { snappedBubble: Bubble, newBubbles: Bubble[] } => {
    let minDist = Infinity;
    let closestCell = { row: 0, col: 0 };

    for (let row = 0; row < GRID_ROWS; row++) {
        for (let col = 0; col < (row % 2 === 0 ? GRID_COLS : GRID_COLS - 1); col++) {
            if (existingBubbles.find(b => b.gridRow === row && b.gridCol === col)) continue;
            
            const { x, y } = getPixelCoordinates(row, col);
            const dist = Math.hypot(shootingBubble.x - x, shootingBubble.y - y);

            const hasNeighbor = getNeighbors(row, col).some(n =>
                existingBubbles.find(b => b.gridRow === n.row && b.gridCol === n.col)
            );
            if (!hasNeighbor && row !== 0) continue;

            if (dist < minDist) {
                minDist = dist;
                closestCell = { row, col };
            }
        }
    }
    
    const { x, y } = getPixelCoordinates(closestCell.row, closestCell.col);
    const newBubble: Bubble = {
        ...shootingBubble,
        id: `r${closestCell.row}c${closestCell.col}`,
        x,
        y,
        gridRow: closestCell.row,
        gridCol: closestCell.col,
    };
    return { snappedBubble: newBubble, newBubbles: [...existingBubbles, newBubble] };
};

const getNeighbors = (row: number, col: number): { row: number, col: number }[] => {
    const neighbors = [];
    const isOddRow = row % 2 === 1;

    const directions = [
        { r: 0, c: -1 }, { r: 0, c: 1 }, // left, right
        { r: -1, c: isOddRow ? 0 : -1 }, { r: -1, c: isOddRow ? 1 : 0 }, // top-left, top-right
        { r: 1, c: isOddRow ? 0 : -1 }, { r: 1, c: isOddRow ? 1 : 0 }, // bottom-left, bottom-right
    ];

    for (const dir of directions) {
        const nRow = row + dir.r;
        const nCol = col + dir.c;
        if (nRow >= 0 && nRow < GRID_ROWS && nCol >= 0 && nCol < (nRow % 2 === 0 ? GRID_COLS : GRID_COLS - 1)) {
            neighbors.push({ row: nRow, col: nCol });
        }
    }
    return neighbors;
};

export const findMatches = (startBubble: Bubble, allBubbles: Bubble[]): Bubble[] => {
    const toCheck: Bubble[] = [startBubble];
    const matched: Bubble[] = [];
    const visited = new Set<string>();
    visited.add(startBubble.id.toString());
    
    while (toCheck.length > 0) {
        const current = toCheck.pop()!;
        if (current.color === startBubble.color) {
            matched.push(current);
            const neighbors = getNeighbors(current.gridRow!, current.gridCol!);
            for (const n of neighbors) {
                const neighborBubble = allBubbles.find(b => b.gridRow === n.row && b.gridCol === n.col);
                if (neighborBubble && !visited.has(neighborBubble.id.toString())) {
                    visited.add(neighborBubble.id.toString());
                    toCheck.push(neighborBubble);
                }
            }
        }
    }
    return matched;
};

export const findFloatingBubbles = (allBubbles: Bubble[]): Bubble[] => {
    const supported = new Set<string>();
    const toCheck: Bubble[] = allBubbles.filter(b => b.gridRow === 0);
    toCheck.forEach(b => supported.add(b.id.toString()));

    let i = 0;
    while(i < toCheck.length) {
        const current = toCheck[i++];
        const neighbors = getNeighbors(current.gridRow!, current.gridCol!);
        for (const n of neighbors) {
            const neighborBubble = allBubbles.find(b => b.gridRow === n.row && b.gridCol === n.col);
            if (neighborBubble && !supported.has(neighborBubble.id.toString())) {
                supported.add(neighborBubble.id.toString());
                toCheck.push(neighborBubble);
            }
        }
    }
    return allBubbles.filter(b => !supported.has(b.id.toString()));
};

export const setBubblesPopping = (allBubbles: Bubble[], bubblesToPop: Bubble[]): Bubble[] => {
    const popIds = new Set(bubblesToPop.map(b => b.id));
    return allBubbles.map(b => popIds.has(b.id) ? { ...b, isPopping: true } : b);
}

export const calculateTrajectory = (angle: number, gameWidth: number, launcherY: number): string => {
    const angleRad = (angle - 90) * (Math.PI / 180);
    const startX = gameWidth / 2;
    const startY = launcherY;

    // Extend line far enough to guarantee it hits a wall or top
    const endX = startX + Math.cos(angleRad) * 2000;
    const endY = startY + Math.sin(angleRad) * 2000;

    let wallHitX, wallHitY, wall;
    if (endX < BUBBLE_RADIUS) {
        wall = 'left';
        wallHitY = startY + (BUBBLE_RADIUS - startX) * Math.tan(angleRad);
        wallHitX = BUBBLE_RADIUS;
    } else if (endX > gameWidth - BUBBLE_RADIUS) {
        wall = 'right';
        wallHitY = startY + (gameWidth - BUBBLE_RADIUS - startX) * Math.tan(angleRad);
        wallHitX = gameWidth - BUBBLE_RADIUS;
    } else {
        wallHitX = endX;
        wallHitY = endY;
    }
    
    if (wallHitY < BUBBLE_RADIUS) {
        wallHitY = BUBBLE_RADIUS;
        wallHitX = startX + (BUBBLE_RADIUS - startY) / Math.tan(angleRad);
        return `${startX},${startY} ${wallHitX},${wallHitY}`;
    }

    const points = [`${startX},${startY}`, `${wallHitX},${wallHitY}`];
    
    if (wall) {
        const reflectedAngleRad = Math.PI - angleRad;
        const reflectedEndX = wallHitX + Math.cos(reflectedAngleRad) * 2000;
        const reflectedEndY = wallHitY + Math.sin(reflectedAngleRad) * 2000;
        
        let finalX = reflectedEndX, finalY = reflectedEndY;
        if(reflectedEndY < BUBBLE_RADIUS) {
            finalY = BUBBLE_RADIUS;
            finalX = wallHitX + (BUBBLE_RADIUS - wallHitY) / Math.tan(reflectedAngleRad);
        }
        
        if (finalX < BUBBLE_RADIUS) {
            finalX = BUBBLE_RADIUS;
        } else if (finalX > gameWidth - BUBBLE_RADIUS) {
            finalX = gameWidth - BUBBLE_RADIUS;
        }


        points.push(`${finalX},${finalY}`);
    }

    return points.join(' ');
};

    