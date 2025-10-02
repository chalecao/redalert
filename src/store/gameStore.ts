import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { generateMap } from '../utils/mapGenerator';

// Types
export type TileType = 'grass' | 'dirt' | 'water' | 'ore' | 'rock';
export type Faction = 'player' | 'enemy' | 'neutral';
export type GamePlayState = 'menu' | 'playing' | 'paused' | 'gameOver' | 'victory';
export type AlertType = 'info' | 'warning' | 'danger';

interface Position {
  x: number;
  y: number;
}

interface Unit {
  id: string;
  type: string;
  faction: Faction;
  position: Position;
  target?: Position;
  from?: Position;
  to?: Position;
  startTime?: number; // 用于计算移动时间
  health: number;
  maxHealth: number;
  damage: number;
  range: number;
  speed: number;
  isMoving: boolean;
  visionRadius: number;
  inventory?: {
    ore: number;
    maxOre: number;
  };
  isHarvesting?: boolean;
  harvestProgress?: number;
  lastAttackTime?: number;
  attackCooldown?: number;
  attackTarget?: string; // 目标单位的 ID
}

interface Building {
  id: string;
  type: string;
  faction: Faction;
  position: Position;
  size: {
    width: number;
    height: number;
  };
  health: number;
  maxHealth: number;
  constructionProgress?: number;
  visionRadius: number;
  warningIssued?: boolean;
}

interface Tile {
  type: TileType;
  buildable: boolean;
}

interface MapData {
  tiles: Tile[][];
  width: number;
  height: number;
}

interface Mission {
  id: string;
  title: string;
  description: string;
  objectives: {
    id: string;
    text: string;
    completed: boolean;
  }[];
}

interface Alert {
  type: AlertType;
  title: string;
  message: string;
  timestamp: number;
}

interface Resources {
  credits: number;
  power: number;
}

interface PlayerStats {
  unitCount: number;
  buildingCount: number;
  kills: number;
  losses: number;
}

interface Selection {
  isSelecting: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

interface GameState {
  // Game state
  gameState: GamePlayState;
  gameTime: number;
  map: MapData;
  units: Unit[];
  buildings: Building[];
  resources: Resources;
  selectedUnits: string[];
  selectedBuilding: string | null;
  selection: Selection;
  viewport: Position;
  fog: number[][];  // 0: fog, 1: partially revealed, 2: visible
  placingBuilding: {
    type: string | null;
    canPlace: boolean;
  };
  mission: Mission;
  alerts: Alert[];
  playerStats: PlayerStats;
  projectiles: Unit[]; // 用于存储投射物（如子弹、导弹等）

  // Actions
  initGame: () => void;
  setGameState: (playstate: GamePlayState) => void;
  selectUnits: (unitIds: string[]) => void;
  moveSelectedUnits: (target: Position) => void;
  updateUnitPosition: (unitId: string, x: number, y: number, isMoving: boolean) => void;
  startSelection: (position: Position) => void;
  updateSelection: (position: Position) => void;
  endSelection: () => void;
  setViewport: (position: Position) => void;
  revealFog: (params: { x: number, y: number, radius: number }) => void;
  buildUnit: (unitType: string) => void;
  buildBuilding: (buildingType: string) => void;
  canAfford: (cost: number) => boolean;
  addAlert: (type: AlertType, title: string, message: string) => void;
  updateHarvester: (unitId: string) => void;
  findNearestFactory: (buildings: Building[], position: Position) => Building | null;
  getTileAt: (x: number, y: number) => Tile | null;
  findNearestOre: (position: Position) => Position | null;
  updateCombat: (unitId: string) => void;
  setGameTime: (time: number) => void;
  addBuilding: (building: Building) => void;
  addUnit: (unit: Unit) => void;
}

export const useGameStore = create<GameState>()(
  immer((set, get) => ({
    // Initial state
    gameState: 'menu',
    gameTime: 0,
    map: {
      tiles: [],
      width: 0,
      height: 0
    },
    units: [],
    buildings: [],
    projectiles: [],
    resources: {
      credits: 2000,
      power: 0
    },
    selectedUnits: [],
    selectedBuilding: null,
    selection: {
      isSelecting: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0
    },
    viewport: {
      x: 0,
      y: 0
    },
    fog: [],
    placingBuilding: {
      type: null,
      canPlace: false
    },
    mission: {
      id: 'mission1',
      title: 'Operation Red Dawn',
      description: 'Establish a base and eliminate enemy forces in the area.',
      objectives: [
        {
          id: 'obj1',
          text: 'Build a Power Plant',
          completed: false
        },
        {
          id: 'obj2',
          text: 'Build a Barracks',
          completed: false
        },
        {
          id: 'obj3',
          text: 'Train 5 soldiers',
          completed: false
        },
        {
          id: 'obj4',
          text: 'Destroy enemy Command Center',
          completed: false
        }
      ]
    },
    alerts: [
      {
        type: 'info',
        title: 'Mission Started',
        message: 'Welcome commander. Establish your base and prepare for battle.',
        timestamp: Date.now()
      }
    ],
    playerStats: {
      unitCount: 0,
      buildingCount: 0,
      kills: 0,
      losses: 0
    },

    setViewport: (position: Position) => {
      set({ viewport: position });
    },

    // Actions
    initGame: () => {
      set(state => {
        // Generate map
        const mapData = generateMap(30, 30);
        state.map = mapData;

        // Initialize fog of war
        state.fog = Array(mapData.height)
          .fill(0)
          .map(() => Array(mapData.width).fill(0));

        // Initialize player units
        state.units = [
          {
            id: 'player-unit-1',
            type: 'soldier',
            faction: 'player',
            position: { x: 320, y: 320 },
            health: 100,
            maxHealth: 100,
            damage: 10,
            range: 3,
            speed: 100,
            isMoving: false,
            visionRadius: 4
          },
          {
            id: 'player-unit-2',
            type: 'tank',
            faction: 'player',
            position: { x: 380, y: 320 },
            health: 200,
            maxHealth: 200,
            damage: 30,
            range: 5,
            speed: 70,
            isMoving: false,
            visionRadius: 5
          },
          {
            id: 'player-unit-3',
            type: 'harvester',
            faction: 'player',
            position: { x: 320, y: 380 },
            health: 150,
            maxHealth: 150,
            damage: 0,
            range: 1,
            speed: 50,
            isMoving: false,
            visionRadius: 3,
            inventory: {
              ore: 0,
              maxOre: 10
            },
            isHarvesting: false,
            harvestProgress: 0
          }
        ];

        // Initialize player buildings
        state.buildings = [
          {
            id: 'player-building-1',
            type: 'commandCenter',
            faction: 'player',
            position: { x: 256, y: 256 },
            size: { width: 2, height: 2 },
            health: 500,
            maxHealth: 500,
            visionRadius: 6
          }
        ];

        // Initialize enemy units and buildings
        state.units.push(
          {
            id: 'enemy-unit-1',
            type: 'soldier',
            faction: 'enemy',
            position: { x: 1200, y: 1200 },
            health: 100,
            maxHealth: 100,
            damage: 10,
            range: 3,
            speed: 100,
            isMoving: false,
            visionRadius: 4
          },
          {
            id: 'enemy-unit-2',
            type: 'tank',
            faction: 'enemy',
            position: { x: 1260, y: 1200 },
            health: 200,
            maxHealth: 200,
            damage: 30,
            range: 5,
            speed: 70,
            isMoving: false,
            visionRadius: 5
          }
        );

        state.buildings.push(
          {
            id: 'enemy-building-1',
            type: 'commandCenter',
            faction: 'enemy',
            position: { x: 1152, y: 1152 },
            size: { width: 2, height: 2 },
            health: 500,
            maxHealth: 500,
            visionRadius: 6
          }
        );

        // Initialize player stats
        state.playerStats.unitCount = state.units.filter(unit => unit.faction === 'player').length;
        state.playerStats.buildingCount = state.buildings.filter(building => building.faction === 'player').length;

        // Add initial alert
        state.alerts.push({
          type: 'info',
          title: 'New Mission',
          message: 'Operation Red Dawn has begun. Build your base and eliminate enemy forces.',
          timestamp: Date.now()
        });

        // Set game state to playing
        state.gameState = 'menu';
        state.gameTime = 0;
      });
    },

    setGameState: (state: GamePlayState) => {
      set({ gameState: state });
    },

    setGameTime: (time: number) => {
      set(state => {
        state.gameTime = time;
      });
    },

    selectUnits: (unitIds: string[]) => {
      set({ selectedUnits: unitIds });
    },

    addBuilding: (building: Building) => {
      set(state => ({
        buildings: [...state.buildings, building]
      }));
    },

    addUnit: (unit: Unit) => {
      set(state => ({
        units: [...state.units, unit]
      }));
    },

    moveSelectedUnits: (target: Position) => {
      set(state => {
        const { selectedUnits, units } = state;

        // Update targets for all selected units
        selectedUnits.forEach((unitId, index) => {
          const unitIndex = units.findIndex(u => u.id === unitId);
          if (unitIndex !== -1) {
            // Spread units in formation if multiple units selected
            let offset = { x: 0, y: 0 };
            if (selectedUnits.length > 1) {
              // Create a simple grid formation
              const cols = Math.ceil(Math.sqrt(selectedUnits.length));
              const row = Math.floor(index / cols);
              const col = index % cols;
              offset = {
                x: (col - Math.floor(cols / 2)) * 40,
                y: (row - Math.floor(selectedUnits.length / cols / 2)) * 40
              };
            }

            units[unitIndex].target = {
              x: target.x + offset.x,
              y: target.y + offset.y
            };
            units[unitIndex].isMoving = true;
          }
        });

        // Add alert for unit movement
        if (selectedUnits.length > 0) {
          state.alerts.push({
            type: 'info',
            title: 'Units Moving',
            message: `${selectedUnits.length} units moving to designated location.`,
            timestamp: Date.now()
          });
        }
      });
    },

    updateUnitPosition: (unitId: string, x: number, y: number, isMoving: boolean) => {
      set(state => {
        const unitIndex = state.units.findIndex(u => u.id === unitId);
        if (unitIndex !== -1) {
          state.units[unitIndex].position.x = x;
          state.units[unitIndex].position.y = y;
          state.units[unitIndex].isMoving = isMoving;

          // Reveal fog of war around unit if it's a player unit
          if (state.units[unitIndex].faction === 'player') {
            const gridX = Math.floor(x / 64);
            const gridY = Math.floor(y / 64);
            const radius = state.units[unitIndex].visionRadius || 4;

            for (let dy = -radius; dy <= radius; dy++) {
              for (let dx = -radius; dx <= radius; dx++) {
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance <= radius) {
                  const fogY = gridY + dy;
                  const fogX = gridX + dx;

                  if (
                    fogY >= 0 &&
                    fogY < state.fog.length &&
                    fogX >= 0 &&
                    fogX < state.fog[0].length
                  ) {
                    // Fully visible within inner radius
                    if (distance <= radius * 0.7) {
                      state.fog[fogY][fogX] = 2;
                    }
                    // Partially visible in outer radius
                    else {
                      state.fog[fogY][fogX] = Math.max(state.fog[fogY][fogX], 1);
                    }
                  }
                }
              }
            }
          }
        }
      });
    },

    startSelection: (position: Position) => {
      set(state => {
        state.selection = {
          isSelecting: true,
          startX: position.x,
          startY: position.y,
          currentX: position.x,
          currentY: position.y
        };
      });
    },

    updateSelection: (position: Position) => {
      set(state => {
        if (state.selection.isSelecting) {
          state.selection.currentX = position.x;
          state.selection.currentY = position.y;
        }
      });
    },

    endSelection: () => {
      set(state => {
        state.selection.isSelecting = false;
      });
    },

    revealFog: ({ x, y, radius }) => {
      set(state => {
        // Ensure coordinates are within bounds
        if (
          y < 0 ||
          y >= state.fog.length ||
          x < 0 ||
          x >= state.fog[0].length
        ) {
          return;
        }

        // Reveal fog in a circular area
        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance <= radius) {
              const fogY = y + dy;
              const fogX = x + dx;

              if (
                fogY >= 0 &&
                fogY < state.fog.length &&
                fogX >= 0 &&
                fogX < state.fog[0].length
              ) {
                // Fully visible within inner radius
                if (distance <= radius * 0.7) {
                  state.fog[fogY][fogX] = 2;
                }
                // Partially visible in outer radius
                else {
                  state.fog[fogY][fogX] = Math.max(state.fog[fogY][fogX], 1);
                }
              }
            }
          }
        }
      });
    },

    buildUnit: (unitType: string) => {
      set(state => {
        // Check if player has barracks
        const hasBarracks = state.buildings.some(
          b => b.type === 'barracks' && b.faction === 'player' && (!b.constructionProgress || b.constructionProgress >= 100)
        );

        if (!hasBarracks && unitType !== 'harvester') {
          state.alerts.push({
            type: 'warning',
            title: 'Construction Failed',
            message: 'You need a Barracks to train infantry units.',
            timestamp: Date.now()
          });
          return;
        }

        // Check if player has factory for vehicles
        const hasFactory = state.buildings.some(
          b => b.type === 'factory' && b.faction === 'player' && (!b.constructionProgress || b.constructionProgress >= 100)
        );

        if (!hasFactory && (unitType === 'tank' || unitType === 'harvester')) {
          state.alerts.push({
            type: 'warning',
            title: 'Construction Failed',
            message: 'You need a Factory to build vehicles.',
            timestamp: Date.now()
          });
          return;
        }

        // Deduct resources
        let cost = 0;
        let health = 0;
        let damage = 0;
        let range = 0;
        let speed = 0;
        let visionRadius = 0;

        switch (unitType) {
          case 'soldier':
            cost = 100;
            health = 100;
            damage = 10;
            range = 3;
            speed = 100;
            visionRadius = 4;
            break;
          case 'tank':
            cost = 300;
            health = 200;
            damage = 30;
            range = 5;
            speed = 70;
            visionRadius = 5;
            break;
          case 'harvester':
            cost = 200;
            health = 150;
            damage = 0;
            range = 1;
            speed = 50;
            visionRadius = 3;
            break;
        }

        if (state.resources.credits < cost) {
          state.alerts.push({
            type: 'warning',
            title: 'Insufficient Funds',
            message: `You need ${cost} credits to build this unit.`,
            timestamp: Date.now()
          });
          return;
        }

        state.resources.credits -= cost;

        // Find a spawn position (near command center or barracks)
        const spawnBuilding = state.buildings.find(
          b =>
            b.faction === 'player' &&
            (b.type === 'commandCenter' || b.type === 'barracks' || b.type === 'factory')
        );

        if (!spawnBuilding) {
          state.alerts.push({
            type: 'warning',
            title: 'Construction Failed',
            message: 'No valid building to spawn units from.',
            timestamp: Date.now()
          });
          return;
        }

        // Create the unit
        const newUnit = {
          id: `player-unit-${Date.now()}`,
          type: unitType,
          faction: 'player' as Faction,
          position: {
            x: spawnBuilding.position.x + 100,
            y: spawnBuilding.position.y + 100
          },
          health,
          maxHealth: health,
          damage,
          range,
          speed,
          isMoving: false,
          visionRadius,

          ...(unitType === 'harvester' ? {
            inventory: {
              ore: 0,
              maxOre: 10
            },
            isHarvesting: false,
            harvestProgress: 0
          } : {})
        };

        state.units.push(newUnit);
        state.playerStats.unitCount = state.units.filter(unit => unit.faction === 'player').length;

        // Add alert
        state.alerts.push({
          type: 'info',
          title: 'Unit Produced',
          message: `New ${unitType} is ready for battle.`,
          timestamp: Date.now()
        });

        // Check mission objectives
        if (unitType === 'soldier') {
          const soldierCount = state.units.filter(
            u => u.type === 'soldier' && u.faction === 'player'
          ).length;

          if (soldierCount >= 5) {
            const objective = state.mission.objectives.find(obj => obj.id === 'obj3');
            if (objective && !objective.completed) {
              objective.completed = true;
              state.alerts.push({
                type: 'info',
                title: 'Objective Completed',
                message: 'You have trained 5 soldiers.',
                timestamp: Date.now()
              });
            }
          }
        }
      });
    },

    buildBuilding: (buildingType: string) => {
      set(state => {
        // Deduct resources
        let cost = 0;
        let health = 0;
        let size = { width: 2, height: 2 };
        let powerProduction = 0;
        let powerConsumption = 0;
        let visionRadius = 0;

        switch (buildingType) {
          case 'powerPlant':
            cost = 200;
            health = 200;
            size = { width: 1, height: 1 };
            powerProduction = 100;
            visionRadius = 4;
            break;
          case 'barracks':
            cost = 300;
            health = 300;
            size = { width: 1, height: 1 };
            powerConsumption = 20;
            visionRadius = 5;
            break;
          case 'factory':
            cost = 500;
            health = 400;
            size = { width: 2, height: 2 };
            powerConsumption = 30;
            visionRadius = 5;
            break;
        }

        if (state.resources.credits < cost) {
          state.alerts.push({
            type: 'warning',
            title: 'Insufficient Funds',
            message: `You need ${cost} credits to build this building.`,
            timestamp: Date.now()
          });
          return;
        }

        state.resources.credits -= cost;

        // For demo, just place the building in a fixed position
        // In a real game, we'd allow the player to place the building
        const existingBuildingCount = state.buildings.filter(
          b => b.faction === 'player'
        ).length;

        const newBuilding = {
          id: `player-building-${Date.now()}`,
          type: buildingType,
          faction: 'player' as Faction,
          position: {
            x: 256 + (existingBuildingCount * 150),
            y: 256 + (existingBuildingCount * 50)
          },
          size,
          health,
          maxHealth: health,
          constructionProgress: 0,
          visionRadius
        };

        state.buildings.push(newBuilding);

        // Update power
        if (powerProduction > 0) {
          state.resources.power += powerProduction;
        }
        if (powerConsumption > 0) {
          state.resources.power -= powerConsumption;
        }

        state.playerStats.buildingCount = state.buildings.filter(
          building => building.faction === 'player'
        ).length;

        // Add alert
        state.alerts.push({
          type: 'info',
          title: 'Construction Started',
          message: `Building ${buildingType} construction in progress.`,
          timestamp: Date.now()
        });

        // Check mission objectives
        if (buildingType === 'powerPlant') {
          const objective = state.mission.objectives.find(obj => obj.id === 'obj1');
          if (objective && !objective.completed) {
            objective.completed = true;
            state.alerts.push({
              type: 'info',
              title: 'Objective Completed',
              message: 'You have built a Power Plant.',
              timestamp: Date.now()
            });
          }
        } else if (buildingType === 'barracks') {
          const objective = state.mission.objectives.find(obj => obj.id === 'obj2');
          if (objective && !objective.completed) {
            objective.completed = true;
            state.alerts.push({
              type: 'info',
              title: 'Objective Completed',
              message: 'You have built a Barracks.',
              timestamp: Date.now()
            });
          }
        }

        // Simulating construction completion
        setTimeout(() => {
          set(state => {
            const buildingIndex = state.buildings.findIndex(b => b.id === newBuilding.id);
            if (buildingIndex !== -1) {
              state.buildings[buildingIndex].constructionProgress = 100;

              state.alerts.push({
                type: 'info',
                title: 'Construction Complete',
                message: `${buildingType} is now operational.`,
                timestamp: Date.now()
              });
            }
          });
        }, 5000);
      });
    },

    canAfford: (cost: number): boolean => {
      return get().resources.credits >= cost;
    },

    addAlert: (type: AlertType, title: string, message: string) => {
      set(state => {
        state.alerts.push({
          type,
          title,
          message,
          timestamp: Date.now()
        });

        // Keep only the last 10 alerts
        if (state.alerts.length > 10) {
          state.alerts = state.alerts.slice(-10);
        }
      });
    },

    updateHarvester: (unitId: string) => {
      set((state) => {
        const unit = state.units.find(u => u.id === unitId);
        if (!unit || unit.type !== 'harvester') return state;

        const currentTile = state.getTileAt(unit.position.x, unit.position.y);

        // 如果在工厂旁边且背包有矿石，卸载矿石
        const nearestFactory = state.findNearestFactory(state.buildings, unit.position);
        if (nearestFactory) {
          const distanceToFactory = Math.sqrt(
            Math.pow(nearestFactory.position.x - unit.position.x, 2) +
            Math.pow(nearestFactory.position.y - unit.position.y, 2)
          );

          if (distanceToFactory < 100 && (unit.inventory?.ore || 0) > 0) {
            // 卸载矿石并增加资源，然后寻找新的矿石
            const nearestOre = state.findNearestOre(unit.position);
            return {
              ...state,
              resources: {
                ...state.resources,
                credits: state.resources.credits + (unit.inventory?.ore || 0) * 10
              },
              units: state.units.map(u =>
                u.id === unitId ? {
                  ...u,
                  inventory: {
                    ...u.inventory,
                    ore: 0
                  },
                  isHarvesting: false,
                  target: nearestOre, // 设置新的矿石目标
                  isMoving: !!nearestOre // 如果找到矿石就开始移动
                } : u
              )
            };
          }
        }

        // 如果在矿石上且背包未满
        if (currentTile?.type === 'ore' && (unit.inventory?.ore || 0) < (unit.inventory?.maxOre || 10)) {
          // 更新采矿进度
          const newProgress = (unit.harvestProgress || 0) + 0.1;

          if (newProgress >= 1) {
            // 采矿完成，更新库存和地块
            return {
              ...state,
              units: state.units.map(u =>
                u.id === unitId ? {
                  ...u,
                  harvestProgress: 0,
                  inventory: {
                    ...u.inventory,
                    ore: (u.inventory?.ore || 0) + 1
                  }
                } : u
              ),

            };
          }

          // 继续采矿
          return {
            ...state,
            units: state.units.map(u =>
              u.id === unitId ? {
                ...u,
                harvestProgress: newProgress,
                isHarvesting: true
              } : u
            )
          };
        }

        // 如果背包满了，寻找最近的工厂
        if ((unit.inventory?.ore || 0) >= (unit.inventory?.maxOre || 10)) {
          const nearestFactory = state.findNearestFactory(state.buildings, unit.position);
          if (nearestFactory) {
            // 设置返回工厂的目标
            return {
              ...state,
              units: state.units.map(u =>
                u.id === unitId ? {
                  ...u,
                  target: nearestFactory.position,
                  isMoving: true,
                  isHarvesting: false
                } : u
              )
            };
          }
        }

        return state;
      });
    },

    getTileAt: (x: number, y: number) => {
      const state = get();
      // 将世界坐标转换为网格坐标
      const gridX = Math.floor(x / 64); // 假设每个格子是64x64像素
      const gridY = Math.floor(y / 64);

      // 检查坐标是否在地图范围内
      if (
        gridY >= 0 &&
        gridY < state.map.height &&
        gridX >= 0 &&
        gridX < state.map.width
      ) {
        return state.map.tiles[gridY][gridX];
      }

      return null;
    },
    findNearestFactory: (buildings: Building[], position: Position): Building | null => {
      const factories = buildings.filter(b =>
        b.type === 'factory' &&
        b.faction === 'player' &&
        (!b.constructionProgress || b.constructionProgress >= 100)
      );
      console.log('factories', factories);
      if (factories.length === 0) return null;

      return factories.reduce((nearest, current) => {
        const distanceToCurrent = Math.sqrt(
          Math.pow(current.position.x - position.x, 2) +
          Math.pow(current.position.y - position.y, 2)
        );

        const distanceToNearest = Math.sqrt(
          Math.pow(nearest.position.x - position.x, 2) +
          Math.pow(nearest.position.y - position.y, 2)
        );

        return distanceToCurrent < distanceToNearest ? current : nearest;
      });
    },
    findNearestOre: (position: Position) => {
      const state = get();
      let nearestOre: Position | null = null;
      let minDistance = Infinity;

      // 遍历地图寻找最近的矿石
      for (let y = 0; y < state.map.height; y++) {
        for (let x = 0; x < state.map.width; x++) {
          if (state.map.tiles[y][x].type === 'ore') {
            const distance = Math.sqrt(
              Math.pow(x * 64 - position.x, 2) +
              Math.pow(y * 64 - position.y, 2)
            );
            if (distance < minDistance) {
              minDistance = distance;
              nearestOre = { x: x * 64 + 32, y: y * 64 + 32 };
            }
          }
        }
      }
      return nearestOre;
    },
    updateCombat: (unitId: string) => {
      set((state) => {
        const unit = state.units.find(u => u.id === unitId);
        if (!unit || (unit.type !== 'tank' && unit.type !== 'soldier')) return;

        const now = Date.now();
        // 增加对建筑物的攻击冷却时间
        const attackCooldown = unit.type === 'soldier' ? 1000 : 2000; // 士兵1秒，坦克3秒

        if (unit.lastAttackTime && now - unit.lastAttackTime < attackCooldown) {
          return;
        }

        // 寻找射程内的敌人
        const enemies = state.units.filter(enemy =>
          enemy.faction !== unit.faction &&
          Math.sqrt(
            Math.pow(enemy.position.x - unit.position.x, 2) +
            Math.pow(enemy.position.y - unit.position.y, 2)
          ) <= unit.range * 64
        );

        if (enemies.length === 0) {
          // 寻找射程内的敌方建筑
          const enemyBuildings = state.buildings.filter(building =>
            building.faction !== unit.faction &&
            Math.sqrt(
              Math.pow(building.position.x - unit.position.x, 2) +
              Math.pow(building.position.y - unit.position.y, 2)
            ) <= unit.range * 32
          );

          if (enemyBuildings.length > 0 && unit.type === 'tank') {
            const commandCenter = enemyBuildings.find(b => b.type === 'commandCenter');
            if (commandCenter) {
              const buildingIndex = state.buildings.findIndex(b => b.id === commandCenter.id);
              if (buildingIndex !== -1) {
                // 降低对建筑物的伤害
                const buildingDamage = Math.floor(unit.damage * 0.5); // 减少50%的伤害
                const newHealth = state.buildings[buildingIndex].health - buildingDamage;

                if (newHealth <= 0) {
                  // 摧毁指挥中心
                  state.buildings.splice(buildingIndex, 1);
                  state.playerStats.kills++;

                  // 检查任务目标
                  const objective = state.mission.objectives.find(obj => obj.id === 'obj4');
                  if (objective && !objective.completed) {
                    objective.completed = true;

                    // 添加胜利提示
                    state.alerts.push({
                      type: 'info',
                      title: 'Mission Accomplished',
                      message: 'Enemy Command Center destroyed! Victory is yours!',
                      timestamp: now
                    });

                    // 设置游戏状态为胜利
                    state.gameState = 'victory';
                  }

                  // 增加奖励
                  state.resources.credits += 1000;

                  return;
                } else {
                  state.buildings[buildingIndex].health = newHealth;

                  // 添加受损提示
                  if (newHealth < state.buildings[buildingIndex].maxHealth * 0.5 &&
                    !state.buildings[buildingIndex].warningIssued) {
                    state.alerts.push({
                      type: 'warning',
                      title: 'Building Under Attack',
                      message: 'Enemy Command Center heavily damaged!',
                      timestamp: now
                    });
                    state.buildings[buildingIndex].warningIssued = true;
                  }
                }

                // 添加投射物效果
                if (!state.projectiles) {
                  state.projectiles = [];
                }

                state.projectiles.push({
                  id: `projectile-${now}`,
                  from: unit.position,
                  to: commandCenter.position,
                  type: 'tank_shell',
                  startTime: now
                });

                // 更新最后攻击时间
                const unitIndex = state.units.findIndex(u => u.id === unitId);
                if (unitIndex !== -1) {
                  state.units[unitIndex].lastAttackTime = now;
                }
              }
            }
          }
          return;
        };

        // 选择最近的敌人
        const nearestEnemy = enemies.reduce((nearest, current) => {
          const distToCurrent = Math.sqrt(
            Math.pow(current.position.x - unit.position.x, 2) +
            Math.pow(current.position.y - unit.position.y, 2)
          );
          const distToNearest = Math.sqrt(
            Math.pow(nearest.position.x - unit.position.x, 2) +
            Math.pow(nearest.position.y - unit.position.y, 2)
          );
          return distToCurrent < distToNearest ? current : nearest;
        });

        // 更新攻击时间
        const unitIndex = state.units.findIndex(u => u.id === unitId);
        if (unitIndex !== -1) {
          state.units[unitIndex].lastAttackTime = now;
        }

        // 处理伤害
        const enemyIndex = state.units.findIndex(u => u.id === nearestEnemy.id);
        if (enemyIndex !== -1) {
          const newHealth = state.units[enemyIndex].health - unit.damage;

          if (newHealth <= 0) {
            // 增加击杀奖励
            const reward = nearestEnemy.type === 'soldier' ? 100 :
              nearestEnemy.type === 'tank' ? 300 :
                nearestEnemy.type === 'harvester' ? 200 : 0;

            state.resources.credits += reward;
            state.playerStats.kills++;

            // 添加击杀提示
            state.alerts.push({
              type: 'info',
              title: 'Enemy Destroyed',
              message: `Enemy ${nearestEnemy.type} destroyed! Reward: ${reward} credits`,
              timestamp: now
            });

            // 移除被摧毁的单位
            state.units.splice(enemyIndex, 1);
          } else {
            state.units[enemyIndex].health = newHealth;
          }
        }

        // 添加投射物
        if (!state.projectiles) {
          state.projectiles = [];
        }

        state.projectiles.push({
          id: `projectile-${now}`,
          from: unit.position,
          to: nearestEnemy.position,
          type: unit.type === 'tank' ? 'tank_shell' : 'bullet',
          startTime: now
        });
      });
    }
  }))
);