/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { BookOpen, FileText, CheckCircle2, RotateCcw, Volume2, VolumeX, Flame, Layers, Sliders, Smartphone, LayoutGrid, Award, Settings, X, Laptop, Monitor, Info } from 'lucide-react';

// --- SPECIFICATION DOCUMENTS ---
const SPEC_FILES = {
  core: {
    title: '1. コアメカニクスと物理挙動',
    icon: <Sliders size={18} />,
    content: `# コアメカニクス仕様（ミノと物理挙動）

## 1. 粒（芳香剤）の基本仕様
* **ビジュアル**: 
  * 色は **赤、青、黄色、緑** の4色。
  * 少し透明感（半透明ガラス・ジェル感）のあるデザイン。
  * 最小単位は円形（球体）をしています。

## 2. ミノの構成と形状
* **粒の数**: 毎ターン、1つのミノとして **5〜6個 of 粒** がランダムに生成・連結されます。
* **生成バリエーション**:
  * 固定パターンではなく、毎ターンランダムな連結形状が自動生成されます。
  * 連結された粒はそれぞれ異なる色が混ざり合って構成されます。

## 3. 落下と分裂の挙動
* **操作段階（落下前）**:
  * プレイヤーが指で触れている間、ミノは1つのオブジェクト（リジッドな連結状態）として天井部分に配置され、左右（x軸）にのみ移動できます。
* **リリース（落下開始）**:
  * プレイヤーが指を離した瞬間に、連結状態を維持したまま、ステージの上部から落下を開始します。
* **着地と分裂**:
  * 落下したミノが、すでに積まれている他の粒、またはステージの底・壁に衝突した瞬間に、連結が即座に解除（分裂）されます。
* **物理演算**:
  * 分裂した後は、各粒が個別の円形オブジェクトになり、重力、衝突、摩擦、転がりのリアルな物理演算に従ってスキマへコロコロと転がって収まります。

## 4. ゲームオーバー条件
* 積み上がった粒がステージの最上部（デッドライン）を超え、新しく出現するミノを生成・配置できなくなった場合にゲームオーバーとなります。`
  },
  elimination: {
    title: '2. 一列連結消去ルール',
    icon: <Layers size={18} />,
    content: `# 消去ルール仕様（一列連結消去）

## 1. 消去の基本条件
* **壁から壁への接続**: 
  * **同じ色**の粒が、ステージの「左の壁」から「右の壁」まで、途切れることなく一続きに連結していることが消去の条件です。
* **判定の柔軟性（歪みの許容）**:
  * 物理演算でリアルに転がるため、粒は綺麗な一直線に並ぶとは限りません。
  * 物理的な配置が上下に波打っていたり、歪んで傾いていたりしても、同じ色の粒同士が接触して、左端の壁から右端の壁まで「連続した経路」が繋がっていれば消去判定の対象となります。

## 2. 消去するタイミング（物理静止後判定）
* **物理静止後の判定（案A採用）**: 
  * 投げ落としたミノ（粒）がコロコロと動き、すべての粒の物理的な動き（速度、回転）が完全に静止（または一定以下に落ち着いた安定状態）した時点で一列連結のチェックを実行します。
  * 粒が不規則に転がっている間は判定を行いません。これにより、プレイヤーは「すべての粒の動きが落ち着くのを見守りながら」連鎖や消去をドキドキして待つ、安定した遊びやすいゲームデザインとなります。

## 3. 連結判定アルゴリズム
* 各粒をノード、粒同士の物理的な接触をエッジとするグラフ構造として判定します。
* **接続判定の流れ**:
  1. ステージの左壁（または左壁に接触している）「特定の色Aの粒」を始点とします。
  2. 始点から、同じ色Aで互いに接触している他の粒を順に探索（深さ優先探索または幅優先探索）します。
  3. その探索ルートが、最終的に右壁（または右壁に接触している範囲）に到達した場合、その連結グループを「一列繋がった」とみなします。

## 4. 消去時の挙動
* **即時消去**: 接続が確認されたグループに属する同じ色の粒は、ステージ上から消滅（フェードアウト等）します。
* **再落下（連鎖）**:
  * 消去された粒の上に載っていた他の粒は、支えを失い、物理演算に基づいて再び下に落下し、転がります。
  * これによって移動した結果、再度「壁から壁への接続」が成立した場合は、連鎖的に自動で消去が発生します。`
  },
  controls: {
    title: '3. タッチ操作設計',
    icon: <Smartphone size={18} />,
    content: `# 操作方法仕様（タッチ操作）

## 1. 基本操作：タッチリリース落下方式
* **タッチ判定**: 画面上のどの場所（エリア）を触っても操作に反応します。
* **左右移動 (x軸)**:
  * 画面にタッチしたまま指を左右へ滑らせると（ドラッグ）、ミノがその指の位置に合わせてx軸上で左右に同期して動き、位置調節ができます。
* **落下実行**:
  * 指を画面から離す（リリース）と、その位置から連結ミノが物理的重力をもって下に落下します。

## 2. 回転機能の排除
* 落下後にすべてが物理演算によってバラバラかつランダムに崩れていく性質を活かすため、**回転機能は搭載しません**。
* プレイヤーは純粋に落下開始の左右位置（x軸）を決定することに集中できます。`
  },
  layout: {
    title: '4. 画面レイアウトとUI',
    icon: <LayoutGrid size={18} />,
    content: `# 画面レイアウト・UI仕様

## 1. 2Dゲーム画面構成
ゲーム画面は、主に以下のエリアで構成されます。

* **ゲームヘッダー**: スコア表示、現在の連鎖数、リトライメニューなど。
* **ステージエリア**: 横幅を「1」としたとき、高さが「2」となる縦長（1:2）のアスペクト比を維持する物理配置空間。
* **NEXT表示**: 次に落下してくるミノ（ランダムに連結された5〜6個の粒）を表示。

## 2. 2:1アスペクト比ステージ
* **ステージ比率**: 
  * 横1：縦2の縦長エリアを保持します。
* **壁と底（2D物理衝突境界）**:
  * ステージの左右の壁、および底面には物理衝突境界（コライダー）が配置されます。
  * 落下してきた粒が跳ね返ったり転がったりする領域となります。
  * 上部（天井）にはデッドラインが存在し、これを超えるとゲームオーバーとなります。

## 3. 粒のビジュアル表現
* 赤、青、黄色、緑の透明感がある、芳香剤のジェルのような美しく丸い半透明なテクスチャーでレンダリングされます。

## 4. ステージ背景の選択機能とタイミング
プレイヤーは、好みの香りを変えるようなイメージで、ステージの背景テーマをリアルタイムに変更可能です。

### 4.1. 背景テーマ（フレグランス・バリエーション）
* **1. クリーンサボン (Clean Savon)**: 清潔感あふれるホワイト＆ライトブルーをベースカラーとし、柔らかなバブルの粒子が浮遊する爽快な背景。
* **2. シトラスオーチャード (Citrus Orchard)**: 瑞々しい柑橘系果樹園をイメージした、明るく活気のあるイエロー＆オレンジのビタミンカラーステージ。
* **3. ラベンダーフィールド (Lavender Field)**: 心地よい香りが広がる夕方のラベンダー畑を思わせる、癒しを感じるパープル＆ラベンダーの落ち着いた背景。
* **4. フォレストスパ (Forest Spa)**: ヒーリング温泉や森林浴を連想させる、リフレッシュに最適なディープグリーン＆ミントの癒やしの自然空間。`
  }
};

// --- FRAGRANCE THEMES ---
interface ScentTheme {
  id: string;
  name: string;
  labelJp: string;
  desc: string;
  gradientFrom: string;
  gradientTo: string;
  beadColors: string[];
  particleColor: string;
}

const SHIFT_THEMES: ScentTheme[] = [
  {
    id: 'savon',
    name: 'Clean Savon',
    labelJp: 'クリーンサボン',
    desc: '清潔感あふれるシャボンの粒子が浮遊する爽快な空間',
    gradientFrom: '#f0f9ff',
    gradientTo: '#e0f2fe',
    beadColors: ['#38bdf8', '#0284c7'],
    particleColor: 'rgba(56, 189, 248, 0.4)'
  },
  {
    id: 'citrus',
    name: 'Citrus Orchard',
    labelJp: 'シトラスオーチャード',
    desc: 'もぎたてレモンやオレンジが香るビタミン空間',
    gradientFrom: '#fffbeb',
    gradientTo: '#fef3c7',
    beadColors: ['#f59e0b', '#ea580c'],
    particleColor: 'rgba(245, 158, 11, 0.4)'
  },
  {
    id: 'lavender',
    name: 'Lavender Field',
    labelJp: 'ラベンダーフィールド',
    desc: '夕方の穏やかな光と癒しに包まれるラベンダー畑',
    gradientFrom: '#faf5ff',
    gradientTo: '#f3e8ff',
    beadColors: ['#c084fc', '#7c3aed'],
    particleColor: 'rgba(192, 132, 252, 0.4)'
  },
  {
    id: 'forest',
    name: 'Forest Spa',
    labelJp: 'フォレストスパ',
    desc: 'みずみずしい緑に癒される深い森林浴の静寂',
    gradientFrom: '#f0fdf4',
    gradientTo: '#dcfce7',
    beadColors: ['#4ade80', '#16a34a'],
    particleColor: 'rgba(74, 222, 128, 0.4)'
  }
];

// --- GAME LOGIC TYPES ---
interface BeadNode {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number; // 0, 1, 2, 3 (Red, Blue, Yellow, Green)
  isEliminating: boolean;
  eliminateProgress: number; // 0..1
}

interface MinoBead {
  rx: number; // Relative X to mino center
  ry: number; // Relative Y to mino center
  color: number;
}

interface ActiveMino {
  x: number;
  y: number;
  vy: number;
  isReleased: boolean;
  isRigid: boolean;
  beads: MinoBead[];
}

interface SplashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
}

// --- SOUND FUNCTION (using Web Audio API to satisfy zero external assets rule) ---
class SoundSynth {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    // Lazy initialized
  }

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  setMute(muted: boolean) {
    this.isMuted = muted;
  }

  playTick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  playPop() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.18);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.18);
  }

  playSplit() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.10, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  playOver() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(50, this.ctx.currentTime + 0.6);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.61);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.62);
  }
}

export default function App() {
  const [appMode, setAppMode] = useState<'game' | 'spec'>('game');
  const [isGameStarted, setIsGameStarted] = useState<boolean>(false);
  const [selectedSpecTab, setSelectedSpecTab] = useState<keyof typeof SPEC_FILES>('core');
  
  // Game Themes & Audio States
  const [selectedTheme, setSelectedTheme] = useState<ScentTheme>(SHIFT_THEMES[0]);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [deviceMode, setDeviceMode] = useState<'pc' | 'mobile'>('pc');

  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [chainCount, setChainCount] = useState<number>(0);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Canvas elements references
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Audio synthesizer
  const soundRef = useRef<SoundSynth | null>(null);
  if (!soundRef.current) {
    soundRef.current = new SoundSynth();
  }

  // Dimension Constants (Optimal 300x600 for compact viewport fitting)
  const STAGE_WIDTH = 300;
  const STAGE_HEIGHT = 600;
  const BEAD_RADIUS = 11;

  // Active Game State in Refs (to prevent performance issues in high-FPS requests)
  const beadsRef = useRef<BeadNode[]>([]);
  const activeMinoRef = useRef<ActiveMino | null>(null);
  const nextMinoRef = useRef<ActiveMino | null>(null);
  const splashParticlesRef = useRef<SplashParticle[]>([]);
  const nextIdRef = useRef<number>(1);
  const touchXRef = useRef<number>(STAGE_WIDTH / 2);
  const isTouchingRef = useRef<boolean>(false);
  const frameCountRef = useRef<number>(0);
  const lastStateRef = useRef<'idle' | 'falling' | 'eliminating' | 'checking'>('idle');
  const delayTickRef = useRef<number>(0);

  // Dynamic Theme Particles
  const backgroundParticlesRef = useRef<{x: number, y: number, r: number, vy: number}[]>([]);

  // Color Definitions for Gel Aroma Beads
  const BEAD_COLOR_DEFINITIONS = useMemo(() => [
    {
      id: 0,
      name: 'チェリーレッド',
      colorMid: 'rgba(239, 68, 68, 0.7)',
      colorDark: 'rgba(185, 28, 28, 0.95)',
      highlight: 'rgba(254, 226, 226, 0.95)',
      sparkle: 'rgba(252, 165, 165, 0.8)'
    },
    {
      id: 1,
      name: 'ミストブルー',
      colorMid: 'rgba(14, 165, 233, 0.7)',
      colorDark: 'rgba(3, 105, 161, 0.95)',
      highlight: 'rgba(224, 242, 254, 0.95)',
      sparkle: 'rgba(125, 211, 252, 0.8)'
    },
    {
      id: 2,
      name: 'シトラスイエロー',
      colorMid: 'rgba(234, 179, 8, 0.7)',
      colorDark: 'rgba(161, 98, 7, 0.95)',
      highlight: 'rgba(254, 252, 232, 0.95)',
      sparkle: 'rgba(253, 224, 71, 0.8)'
    },
    {
      id: 3,
      name: 'ハーブグリーン',
      colorMid: 'rgba(34, 197, 94, 0.7)',
      colorDark: 'rgba(21, 128, 61, 0.95)',
      highlight: 'rgba(240, 253, 244, 0.95)',
      sparkle: 'rgba(134, 239, 172, 0.8)'
    }
  ], []);

  // Sync mute state
  useEffect(() => {
    soundRef.current?.setMute(isMuted);
  }, [isMuted]);

  // Load High Score from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('aroma_puzzle_high_score');
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
  }, []);

  // Update High Score helper
  const updateHighScoreIfNeeded = (current: number) => {
    if (current > highScore) {
      setHighScore(current);
      localStorage.setItem('aroma_puzzle_high_score', current.toString());
    }
  };

  // Generate a random Mino layout
  const createRandomMino = (): ActiveMino => {
    const count = Math.floor(Math.random() * 2) + 5; // 5 to 6 beads
    const beads: MinoBead[] = [];
    const minoColor = Math.floor(Math.random() * 4); // All beads in this mino will be of this color!
    
    // Core center bead
    beads.push({ rx: 0, ry: 0, color: minoColor });

    for (let i = 1; i < count; i++) {
      let placed = false;
      let attempts = 0;
      while (!placed && attempts < 100) {
        attempts++;
        const parent = beads[Math.floor(Math.random() * beads.length)];
        // Random cardinal angle (0, 90, 180, 270)
        const angleIdx = Math.floor(Math.random() * 4);
        const angle = angleIdx * (Math.PI / 2);
        
        // Slightly spaced to touch cleanly
        const rx = parent.rx + Math.round(Math.cos(angle) * (BEAD_RADIUS * 2));
        const ry = parent.ry + Math.round(Math.sin(angle) * (BEAD_RADIUS * 2));

        // Overlap testing inside mino
        const tooClose = beads.some(b => {
          const dSq = (b.rx - rx) ** 2 + (b.ry - ry) ** 2;
          return dSq < (BEAD_RADIUS * 1.8) ** 2;
        });

        if (!tooClose) {
          beads.push({ rx, ry, color: minoColor });
          placed = true;
        }
      }
    }

    return {
      x: STAGE_WIDTH / 2,
      y: 60,
      vy: 0,
      isReleased: false,
      isRigid: true,
      beads
    };
  };

  // Reset Game helper
  const initGame = () => {
    beadsRef.current = [];
    splashParticlesRef.current = [];
    nextIdRef.current = 1;
    activeMinoRef.current = createRandomMino();
    nextMinoRef.current = createRandomMino();
    setScore(0);
    setChainCount(0);
    setGameOver(false);
    lastStateRef.current = 'idle';
    delayTickRef.current = 0;
  };

  // Start the actual game loop
  useEffect(() => {
    if (appMode !== 'game' || !isGameStarted) return;

    // Set up initial background float particles
    const localBgParticles = [];
    for (let i = 0; i < 15; i++) {
      localBgParticles.push({
        x: Math.random() * STAGE_WIDTH,
        y: Math.random() * STAGE_HEIGHT,
        r: Math.random() * 6 + 2,
        vy: -(Math.random() * 0.4 + 0.1)
      });
    }
    backgroundParticlesRef.current = localBgParticles;

    // Run custom game initialization
    initGame();

    let animationId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // --- MAIN CORE RUNTIME (60 FPS Physical Update & Draw Loop) ---
    const updateLoop = () => {
      frameCountRef.current++;

      // 1. BACKGROUND FLOATING PARTICLES
      backgroundParticlesRef.current.forEach(p => {
        p.y += p.vy;
        if (p.y < -10) {
          p.y = STAGE_HEIGHT + 10;
          p.x = Math.random() * STAGE_WIDTH;
        }
      });

      // 2. ACTIVE MINO MANIPULATION (X-AXIS Sync, clamp to bounds)
      const currentMino = activeMinoRef.current;
      if (currentMino && !currentMino.isReleased) {
        // Find left and right bounds relative to mino origin
        let minRx = 0, maxRx = 0;
        currentMino.beads.forEach(b => {
          if (b.rx < minRx) minRx = b.rx;
          if (b.rx > maxRx) maxRx = b.rx;
        });

        const minAvailableX = -minRx + BEAD_RADIUS;
        const maxAvailableX = STAGE_WIDTH - maxRx - BEAD_RADIUS;
        
        // Sync to latest touch coords
        let targetX = touchXRef.current;
        if (targetX < minAvailableX) targetX = minAvailableX;
        if (targetX > maxAvailableX) targetX = maxAvailableX;
        currentMino.x = targetX;
      }

      // 3. PHYSICAL RE-CALCULATIONS
      // Is gravity pulling standard beads?
      const normalBeads = beadsRef.current;
      const GRAVITY_CONSTANT = 0.28;
      const FRICTION_REDUCTION = 0.975;
      const RESTITUTION_COEFF = 0.18; // Soft gel-bead gel bounce

      // Calculate falling rigid Mino
      if (currentMino && currentMino.isReleased && currentMino.isRigid) {
        currentMino.vy += GRAVITY_CONSTANT;
        currentMino.y += currentMino.vy;

        // Perform obstacle/boundary collision detection for rigid mino
        let collided = false;

        for (const b of currentMino.beads) {
          const beadAbsoluteX = currentMino.x + b.rx;
          const beadAbsoluteY = currentMino.y + b.ry;

          // Hit floor?
          if (beadAbsoluteY + BEAD_RADIUS >= STAGE_HEIGHT) {
            collided = true;
            break;
          }

          // Hit any already settled bead?
          for (const s of normalBeads) {
            if (s.isEliminating) continue;
            const distSq = (s.x - beadAbsoluteX) ** 2 + (s.y - beadAbsoluteY) ** 2;
            if (distSq < (BEAD_RADIUS * 2) ** 2) {
              collided = true;
              break;
            }
          }
          if (collided) break;
        }

        if (collided) {
          // Dissolve structure immediately into ordinary physical beads!
          soundRef.current?.playSplit();
          currentMino.isRigid = false;

          // Convert each circle to standard free-rolling Node
          currentMino.beads.forEach(b => {
            const absX = currentMino.x + b.rx;
            const absY = currentMino.y + b.ry;
            
            // Give subtle expansion disperse to look gorgeous
            const dispersionVx = (Math.random() - 0.5) * 1.5;
            const dispersionVy = currentMino.vy * 0.1 + (Math.random() * 0.5);

            beadsRef.current.push({
              id: nextIdRef.current++,
              x: absX,
              y: absY,
              vx: dispersionVx,
              vy: dispersionVy,
              color: b.color,
              isEliminating: false,
              eliminateProgress: 0
            });
          });

          // Check top deadline height limit (120 pixels threshold for 600px stage)
          const deadLineThreshold = 120;
          const exceededBeads = beadsRef.current.filter(b => b.y < deadLineThreshold && !b.isEliminating);
          
          if (exceededBeads.length > 0) {
            soundRef.current?.playOver();
            setGameOver(true);
            activeMinoRef.current = null;
          } else {
            // Spawn next mino immediately upon collision with other beads/floor!
            const spawned = nextMinoRef.current || createRandomMino();
            activeMinoRef.current = spawned;
            nextMinoRef.current = createRandomMino();
          }
        }
      }

      // Physics logic for standard beads
      const livingBeads = normalBeads.filter(b => !b.isEliminating);
      
      const MAX_SPEED_CAP = 8.0;

      // Update basic positions
      livingBeads.forEach(b => {
        b.vy += GRAVITY_CONSTANT;
        b.vx *= FRICTION_REDUCTION;
        b.vy *= FRICTION_REDUCTION;

        // Speed cap to prevent extreme physics explosions ("荒ぶる" behavior)
        const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        if (speed > MAX_SPEED_CAP) {
          b.vx = (b.vx / speed) * MAX_SPEED_CAP;
          b.vy = (b.vy / speed) * MAX_SPEED_CAP;
        }

        b.x += b.vx;
        b.y += b.vy;

        // Wall limits
        if (b.x - BEAD_RADIUS < 0) {
          b.x = BEAD_RADIUS;
          if (Math.abs(b.vx) > 0.3) {
            b.vx = -b.vx * RESTITUTION_COEFF;
          } else {
            b.vx = 0;
          }
        }
        if (b.x + BEAD_RADIUS > STAGE_WIDTH) {
          b.x = STAGE_WIDTH - BEAD_RADIUS;
          if (Math.abs(b.vx) > 0.3) {
            b.vx = -b.vx * RESTITUTION_COEFF;
          } else {
            b.vx = 0;
          }
        }
        // Floor limit
        if (b.y + BEAD_RADIUS > STAGE_HEIGHT) {
          b.y = STAGE_HEIGHT - BEAD_RADIUS;
          if (Math.abs(b.vy) > 0.3) {
            b.vy = -b.vy * RESTITUTION_COEFF;
          } else {
            b.vy = 0;
          }
          b.vx *= 0.82; // extra friction on floor roll
        }
      });

      // Constraint relaxation passes (iterative resolution for beautiful overlapping marble stacking)
      const RELAX_PASSES = 10;
      for (let pass = 0; pass < RELAX_PASSES; pass++) {
        for (let i = 0; i < livingBeads.length; i++) {
          const bi = livingBeads[i];
          for (let j = i + 1; j < livingBeads.length; j++) {
            const bj = livingBeads[j];
            const dx = bj.x - bi.x;
            const dy = bj.y - bi.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const targetDist = BEAD_RADIUS * 2;

            if (dist < targetDist) {
              const overlap = targetDist - dist;
              // Safe normal avoidance
              const nx = dist > 0.01 ? dx / dist : 1;
              const ny = dist > 0.01 ? dy / dist : 0;

              // Push apart dynamically
              bi.x -= nx * overlap * 0.5;
              bi.y -= ny * overlap * 0.5;
              bj.x += nx * overlap * 0.5;
              bj.y += ny * overlap * 0.5;

              // Bounce impulse velocities logic
              const rvx = bj.vx - bi.vx;
              const rvy = bj.vy - bi.vy;
              const velAlongNormal = rvx * nx + rvy * ny;

              if (velAlongNormal < 0) {
                // Resting contact threshold: if relative speed is low, use inelastic collision (no bounce) to avoid vibrations
                const bounceCoeff = Math.abs(velAlongNormal) > 0.4 ? 0.05 : 0.0;
                const impulse = -(1.0 + bounceCoeff) * velAlongNormal / 2;
                bi.vx -= nx * impulse;
                bi.vy -= ny * impulse;
                bj.vx += nx * impulse;
                bj.vy += ny * impulse;
              }
            }
          }
        }

        // Clamp beads strictly to walls and floor boundary on each pass so compressed beads don't push each other past limits
        for (const b of livingBeads) {
          if (b.x - BEAD_RADIUS < 0) {
            b.x = BEAD_RADIUS;
            if (Math.abs(b.vx) > 0.3) b.vx = -b.vx * RESTITUTION_COEFF;
            else b.vx = 0;
          }
          if (b.x + BEAD_RADIUS > STAGE_WIDTH) {
            b.x = STAGE_WIDTH - BEAD_RADIUS;
            if (Math.abs(b.vx) > 0.3) b.vx = -b.vx * RESTITUTION_COEFF;
            else b.vx = 0;
          }
          if (b.y + BEAD_RADIUS > STAGE_HEIGHT) {
            b.y = STAGE_HEIGHT - BEAD_RADIUS;
            if (Math.abs(b.vy) > 0.3) b.vy = -b.vy * RESTITUTION_COEFF;
            else b.vy = 0;
            b.vx *= 0.82;
          }
        }
      }

      // Keep speeds in check for any beads after relaxation too
      for (const b of livingBeads) {
        const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        if (speed > MAX_SPEED_CAP) {
          b.vx = (b.vx / speed) * MAX_SPEED_CAP;
          b.vy = (b.vy / speed) * MAX_SPEED_CAP;
        }
      }

      // Check if physical beads have came to rest (Sleep Detection)
      let allSettled = true;
      if (currentMino && currentMino.isReleased) {
        allSettled = false; // still waiting for drop to crash
      } else {
        const threshold = 0.08;
        for (const b of livingBeads) {
          if (Math.abs(b.vx) >= threshold || Math.abs(b.vy) >= threshold) {
            allSettled = false;
            break;
          }
        }
      }

      // Clean up eliminating beads state increment
      const eliminatingBeads = normalBeads.filter(b => b.isEliminating);
      eliminatingBeads.forEach(b => {
        b.eliminateProgress += 0.04;
      });

      // Remove fully faded eliminated beads
      const completeRemoved = eliminatingBeads.filter(b => b.eliminateProgress >= 1.0);
      if (completeRemoved.length > 0) {
        beadsRef.current = normalBeads.filter(b => !(b.isEliminating && b.eliminateProgress >= 1.0));
        
        // Push remaining back to gravity state
        beadsRef.current.forEach(rem => {
          if (!rem.isEliminating) {
            rem.vx += (Math.random() - 0.5) * 0.5; // slight tiny kick on fall
          }
        });
      }

      // Update particle physics
      splashParticlesRef.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.025;
      });
      splashParticlesRef.current = splashParticlesRef.current.filter(p => p.alpha > 0);

      // 4. CONNECTION AND ELIMINATION SEARCH ENGINE (TIMING: AFTER RESTING)
      if (allSettled && beadsRef.current.length > 0 && eliminatingBeads.length === 0) {
        
        // Left-to-Right connectedness BFS routine (for same colored particles)
        const connectedGroupToClear: Set<number> = new Set();

        // Check for each color independently
        for (let baseColor = 0; baseColor < 4; baseColor++) {
          const sameColorBeads = beadsRef.current.filter(b => b.color === baseColor && !b.isEliminating);
          if (sameColorBeads.length === 0) continue;

          // Helper lists for left boundary and right boundary
          const leftBoundaryBeads = sameColorBeads.filter(b => b.x <= BEAD_RADIUS * 3.5);
          const rightBoundaryBeads = sameColorBeads.filter(b => b.x >= STAGE_WIDTH - BEAD_RADIUS * 3.5);

          if (leftBoundaryBeads.length > 0 && rightBoundaryBeads.length > 0) {
            // BFS exploration
            const visited = new Set<number>();
            const queue: BeadNode[] = [...leftBoundaryBeads];
            queue.forEach(q => visited.add(q.id));

            while (queue.length > 0) {
              const curr = queue.shift()!;
              
              // Find neighbors of same color that are physically colliding
              const neighbors = sameColorBeads.filter(b => {
                if (visited.has(b.id)) return false;
                // Check physical contact (with generous epsilon offset for stable connectivity)
                const dist = Math.sqrt((b.x - curr.x) ** 2 + (b.y - curr.y) ** 2);
                return dist <= BEAD_RADIUS * 2 * 1.35; // soft gel beads contact range
              });

              neighbors.forEach(n => {
                visited.add(n.id);
                queue.push(n);
              });
            }

            // Did BFS reach the right wall?
            const reachedRightIds = sameColorBeads
              .filter(b => visited.has(b.id) && b.x >= STAGE_WIDTH - BEAD_RADIUS * 3.5);

            if (reachedRightIds.length > 0) {
              // Mark the component!
              sameColorBeads.forEach(b => {
                if (visited.has(b.id)) {
                  connectedGroupToClear.add(b.id);
                }
              });
            }
          }
        }

        if (connectedGroupToClear.size > 0) {
          // Play POP chime sound
          soundRef.current?.playPop();

          // Mark clear flag
          beadsRef.current.forEach(b => {
            if (connectedGroupToClear.has(b.id)) {
              b.isEliminating = true;
              b.eliminateProgress = 0;

              // Create gorgeous sparkling splash particles representation
              const targetDef = BEAD_COLOR_DEFINITIONS[b.color];
              for (let i = 0; i < 6; i++) {
                splashParticlesRef.current.push({
                  x: b.x,
                  y: b.y,
                  vx: (Math.random() - 0.5) * 5,
                  vy: (Math.random() - 0.5) * 5 - 1,
                  color: targetDef.sparkle,
                  size: Math.random() * 4 + 2,
                  alpha: 1.0
                });
              }
            }
          });

          // Combo and Score computation
          const newChain = chainCount + 1;
          setChainCount(newChain);
          const earned = connectedGroupToClear.size * 15 * newChain;
          setScore(prev => {
            const updated = prev + earned;
            updateHighScoreIfNeeded(updated);
            return updated;
          });
        } else {
          // All settled, no clearing can occur, we are ready for next spawn
          setChainCount(0); // Reset combo chain

          // 5. GAME OVER LIMITS EVALUATION & NEXT MINO SPAWNER
          if (!activeMinoRef.current) {
            // Check top deadline height limit (e.g. Y threshold limit < 120 pixels)
            const deadLineThreshold = 120;
            const exceededBeads = beadsRef.current.filter(b => b.y < deadLineThreshold && !b.isEliminating);
            
            if (exceededBeads.length > 0) {
              soundRef.current?.playOver();
              setGameOver(true);
            } else {
              // Safe spawn next mino!
              const spawned = nextMinoRef.current || createRandomMino();
              activeMinoRef.current = spawned;
              nextMinoRef.current = createRandomMino();
            }
          }
        }
      }

      // 6. GRAPHICS RENDERING TO CANVAS (GLASS GLASS AESTHETICS)
      ctx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

      // Drawn background theme gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, STAGE_HEIGHT);
      bgGrad.addColorStop(0, selectedTheme.gradientFrom);
      bgGrad.addColorStop(1, selectedTheme.gradientTo);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

      // Render floating bubbles in theme
      backgroundParticlesRef.current.forEach(p => {
        ctx.fillStyle = selectedTheme.particleColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        // Soft white center glow for savanna air
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.beginPath();
        ctx.arc(p.x - p.r * 0.2, p.y - p.r * 0.2, p.r * 0.3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw Top DeadLine Warning limit (Elegant gel translucent bar styling)
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(0, 120);
      ctx.lineTo(STAGE_WIDTH, 120);
      ctx.stroke();
      ctx.setLineDash([]); // clear dash

      // Text alert above limit if beads pile up close
      const deadLimitApproaching = beadsRef.current.some(b => b.y < 160);
      if (deadLimitApproaching && frameCountRef.current % 40 < 20) {
        ctx.fillStyle = 'rgba(220, 38, 38, 0.6)';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ DEADLINE ALERT ⚡', STAGE_WIDTH / 2, 110);
      }

      // Draw Static existing beads on playfield
      beadsRef.current.forEach(b => {
        const targetPalette = BEAD_COLOR_DEFINITIONS[b.color];
        let radiusDisplay = BEAD_RADIUS;
        let opacityDisplay = 1.0;

        if (b.isEliminating) {
          // Fade shrink animation
          radiusDisplay = BEAD_RADIUS * (1.0 - b.eliminateProgress);
          opacityDisplay = 1.0 - b.eliminateProgress;
        }

        if (radiusDisplay <= 1) return;

        ctx.save();
        ctx.globalAlpha = opacityDisplay;

        // Custom Radial gradient overlay representation for glassy visual look
        const ballGrad = ctx.createRadialGradient(
          b.x - radiusDisplay * 0.3,
          b.y - radiusDisplay * 0.3,
          radiusDisplay * 0.1,
          b.x,
          b.y,
          radiusDisplay
        );
        ballGrad.addColorStop(0, targetPalette.highlight);
        ballGrad.addColorStop(0.2, 'rgba(255, 255, 255, 0.85)');
        ballGrad.addColorStop(0.5, targetPalette.colorMid);
        ballGrad.addColorStop(1, targetPalette.colorDark);

        // draw spherical bead shadow shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 2;

        ctx.fillStyle = ballGrad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, radiusDisplay, 0, Math.PI * 2);
        ctx.fill();

        // Glass boundary rim highlighting representation
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        ctx.restore();
      });

      // Draw active falling / aiming mino (includes outline connection logic)
      if (currentMino) {
        const pointsX = currentMino.beads.map(b => currentMino.x + b.rx);
        const pointsY = currentMino.beads.map(b => currentMino.y + b.ry);

        // 1. Draw connection capsule pipelines (Aura of Gel soap container)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.beginPath();
        currentMino.beads.forEach((b, idx) => {
          const absX = currentMino.x + b.rx;
          const absY = currentMino.y + b.ry;
          if (idx === 0) {
            ctx.moveTo(absX, absY);
          } else {
            ctx.lineTo(absX, absY);
          }
        });
        ctx.stroke();

        // 2. Draw actual individual Beads
        currentMino.beads.forEach(b => {
          const absX = currentMino.x + b.rx;
          const absY = currentMino.y + b.ry;
          const targetPalette = BEAD_COLOR_DEFINITIONS[b.color];

          const ballGrad = ctx.createRadialGradient(
            absX - BEAD_RADIUS * 0.3,
            absY - BEAD_RADIUS * 0.3,
            BEAD_RADIUS * 0.1,
            absX,
            absY,
            BEAD_RADIUS
          );
          ballGrad.addColorStop(0, targetPalette.highlight);
          ballGrad.addColorStop(0.2, 'rgba(255, 255, 255, 0.85)');
          ballGrad.addColorStop(0.5, targetPalette.colorMid);
          ballGrad.addColorStop(1, targetPalette.colorDark);

          ctx.fillStyle = ballGrad;
          ctx.beginPath();
          ctx.arc(absX, absY, BEAD_RADIUS, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        // 3. Draw guiding subtle translucent aim projection line (if aiming)
        if (!currentMino.isReleased) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 6]);
          currentMino.beads.forEach(b => {
            const absX = currentMino.x + b.rx;
            const absY = currentMino.y + b.ry;
            ctx.beginPath();
            ctx.moveTo(absX, absY + BEAD_RADIUS);
            ctx.lineTo(absX, STAGE_HEIGHT);
            ctx.stroke();
          });
          ctx.setLineDash([]);
        }
      }

      // Draw pop splash spark particles
      splashParticlesRef.current.forEach(p => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Cascade Loop
      animationId = requestAnimationFrame(updateLoop);
    };

    animationId = requestAnimationFrame(updateLoop);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [appMode, isGameStarted, selectedTheme, BEAD_COLOR_DEFINITIONS, STAGE_HEIGHT, STAGE_WIDTH, chainCount, highScore]);

  // Handle Touch/Mouse input coordinates
  const getStageCoordinates = (e: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const rect = canvas.getBoundingClientRect();
    
    // Support Touch and standard Mouse events
    let clientX = 0;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
    } else {
      clientX = e.clientX;
    }
    
    // Scale coordinates accurately to canvas pixels
    const relX = clientX - rect.left;
    const scaledX = (relX / rect.width) * STAGE_WIDTH;
    return scaledX;
  };

  const handlePointerStart = (e: any) => {
    if (gameOver) return;
    const xCoord = getStageCoordinates(e);
    touchXRef.current = xCoord;
    isTouchingRef.current = true;
  };

  const handlePointerMove = (e: any) => {
    if (!isTouchingRef.current || gameOver) return;
    const xCoord = getStageCoordinates(e);
    touchXRef.current = xCoord;
  };

  const handlePointerRelease = () => {
    if (!isTouchingRef.current || gameOver) return;
    isTouchingRef.current = false;

    // Trigger release falling!
    const m = activeMinoRef.current;
    if (m && !m.isReleased) {
      m.isReleased = true;
      m.vy = 1.0; // initial smooth dropping force
      soundRef.current?.playTick();
    }
  };

  // Convert spec markdown text to styled headers paragraphs
  const renderSpecMarkdown = (text: string) => {
    return text.split('\n').map((line, index) => {
      if (line.startsWith('# ')) {
        return (
          <h1 key={index} className="text-xl font-bold tracking-tight text-slate-800 border-b border-gray-200 pb-2 mb-4 font-sans">
            {line.substring(2)}
          </h1>
        );
      }
      if (line.startsWith('## ')) {
        return (
          <h2 key={index} className="text-md font-semibold tracking-tight text-slate-800 mt-5 mb-2 border-l-4 border-indigo-500 pl-2.5 font-sans">
            {line.substring(3)}
          </h2>
        );
      }
      if (line.startsWith('### ')) {
        return (
          <h3 key={index} className="text-sm font-semibold text-slate-700 mt-4 mb-2 font-sans">
            {line.substring(4)}
          </h3>
        );
      }
      if (line.startsWith('* ')) {
        const content = line.substring(2);
        let formattedContent: React.ReactNode = content;
        if (content.includes('**')) {
          const parts = content.split('**');
          formattedContent = parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="font-semibold text-slate-900">{part}</strong> : part);
        }
        return (
          <li key={index} className="ml-5 list-disc my-1.5 text-xs text-slate-600 leading-relaxed font-sans">
            {formattedContent}
          </li>
        );
      }
      if (line.startsWith('|')) {
        // Render simple specifications comparison tables representing perfume scents
        if (line.includes('---')) return null;
        const columns = line.split('|').map(c => c.trim()).filter(c => c.length > 0);
        return (
          <div key={index} className="grid grid-cols-3 gap-2 border-b border-gray-100 py-1.5 text-2xs font-sans text-gray-600 bg-gray-50/50 px-2 rounded">
            {columns.map((col, cIdx) => (
              <span key={cIdx} className={cIdx === 0 ? "font-semibold text-gray-800" : ""}>{col}</span>
            ))}
          </div>
        );
      }
      if (line.trim() === '') {
        return <div key={index} className="h-1.5" />;
      }
      return (
        <p key={index} className="text-xs text-slate-700 leading-relaxed my-1 font-sans">
          {line}
        </p>
      );
    });
  };

  // Determine global background text readability colors
  const isThemeLight = selectedTheme.id === 'savon' || selectedTheme.id === 'citrus';
  const textColorClass = isThemeLight ? 'text-slate-800' : 'text-slate-100';
  const subTextColorClass = isThemeLight ? 'text-slate-500' : 'text-slate-300';
  const panelBgClass = isThemeLight ? 'bg-white/80 border-slate-300/60 shadow-slate-200' : 'bg-slate-800/90 border-slate-700/50 shadow-black/40';

  const isPcGameMode = appMode === 'game' && deviceMode === 'pc';

  return (
    <div 
      className={`${isPcGameMode ? 'h-screen max-h-screen overflow-hidden pb-0' : 'min-h-screen pb-6 flex flex-col'} flex flex-col font-sans select-none overflow-x-hidden transition-all duration-700 relative`}
      style={{
        background: `linear-gradient(135deg, ${selectedTheme.gradientFrom}, ${selectedTheme.gradientTo})`,
      }}
    >
      
      {/* GLOBAL HUD SYSTEM HEADER */}
      <header className={`py-3 px-6 shrink-0 flex justify-between items-center shadow-lg border-b transition-colors duration-300 ${
        isThemeLight ? 'bg-white/95 border-slate-200/80 text-slate-800' : 'bg-slate-900/95 border-slate-850/80 text-white'
      }`}>
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-md flex items-center justify-center">
            <BookOpen size={18} />
          </div>
          <div>
            <span className="text-3xs text-indigo-500 font-bold font-mono tracking-widest block leading-none">REAL PHYSICS PUZZLE</span>
            <span className="text-xs font-bold tracking-wider block mt-0.5">つぶつぶ香り玉</span>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => {
              setAppMode('game');
              setIsGameStarted(false);
              soundRef.current?.playTick();
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 border ${
              appMode === 'game'
                ? 'bg-indigo-600 text-white shadow-md border-indigo-500'
                : isThemeLight 
                  ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200' 
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700'
            }`}
          >
            <RotateCcw size={13} />
            <span>ゲーム</span>
          </button>
          
          <button
            onClick={() => {
              setAppMode('spec');
              soundRef.current?.playTick();
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 border ${
              appMode === 'spec'
                ? 'bg-indigo-600 text-white shadow-md border-indigo-500'
                : isThemeLight 
                  ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200' 
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700'
            }`}
          >
            <FileText size={13} />
            <span>仕様書</span>
          </button>

          {/* GLOBAL SETTINGS ACCESSIBLE BUTTON AT THE RIGHT CORNER */}
          <button
            onClick={() => {
              setIsSettingsOpen(prev => !prev);
              soundRef.current?.playTick();
            }}
            className={`p-2 rounded-lg transition-all border flex items-center justify-center ${
              isSettingsOpen 
                ? 'bg-indigo-600 text-white border-indigo-500' 
                : isThemeLight 
                  ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200' 
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border-slate-700'
            }`}
            title="設定メニューを開く"
          >
            <Settings size={15} className={`transition-transform duration-300 ${isSettingsOpen ? 'rotate-45' : ''}`} />
          </button>
        </div>
      </header>

      {/* FLOATING SETTINGS MENU PANEL (ACTIVATED FROM RIGHT TOP BUTTON) */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex justify-end transition-all">
          <div className={`w-80 h-full p-6 shadow-2xl flex flex-col justify-between border-l transition-all duration-300 ${
            isThemeLight ? 'bg-white text-slate-800 border-slate-200' : 'bg-slate-900 text-white border-slate-800'
          }`}>
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-slate-700/20">
                <div className="flex items-center space-x-2">
                  <Settings size={16} className="text-indigo-500" />
                  <span className="font-bold text-sm tracking-wide">ゲーム設定・背景</span>
                </div>
                <button 
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-slate-400 hover:text-rose-500"
                >
                  <X size={16} />
                </button>
              </div>

              {/* 1. DEVICE SCREEN ASPECT RATIO SWITCHER */}
              <div className="space-y-2.5">
                <span className="text-3xs font-bold font-mono text-indigo-500 tracking-wider uppercase block">
                  1. 画面表示モード
                </span>
                <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  <button
                    onClick={() => {
                      setDeviceMode('pc');
                      soundRef.current?.playTick();
                    }}
                    className={`py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center space-x-1.5 transition-all ${
                      deviceMode === 'pc' 
                        ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' 
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <Monitor size={13} />
                    <span>パソコン用</span>
                  </button>
                  <button
                    onClick={() => {
                      setDeviceMode('mobile');
                      soundRef.current?.playTick();
                    }}
                    className={`py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center space-x-1.5 transition-all ${
                      deviceMode === 'mobile' 
                        ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' 
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <Smartphone size={13} />
                    <span>スマホ用</span>
                  </button>
                </div>
              </div>

              {/* 2. INSTANT DYNAMIC AROMA BACKGROUND CONTROLLER */}
              <div className="space-y-3">
                <span className="text-3xs font-bold font-mono text-indigo-500 tracking-wider uppercase block">
                  2. 香り（背景・テーマ色）
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {SHIFT_THEMES.map(theme => (
                    <button
                      key={theme.id}
                      onClick={() => {
                        setSelectedTheme(theme);
                        soundRef.current?.playTick();
                      }}
                      className={`w-full text-left rounded-xl p-2.5 transition-all flex items-center space-x-2.5 border ${
                        selectedTheme.id === theme.id
                          ? 'border-indigo-500 bg-indigo-500/10'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 bg-transparent'
                      }`}
                    >
                      <div 
                        className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center shadow-inner"
                        style={{ background: `linear-gradient(135deg, ${theme.gradientFrom}, ${theme.gradientTo})` }}
                      >
                        <div className="w-2.5 h-2.5 rounded-full opacity-85 shadow" style={{ backgroundColor: theme.beadColors[1] }} />
                      </div>
                      <div className="text-left leading-none">
                        <span className="font-bold text-[11px] block text-slate-800 dark:text-slate-100">{theme.labelJp}</span>
                        <span className="text-[9px] block text-slate-400 mt-0.5">{theme.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. SOUND CONTROLLER */}
              <div className="space-y-2 pb-4">
                <span className="text-3xs font-bold font-mono text-indigo-500 tracking-wider uppercase block">
                  3. 効果音設定
                </span>
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`w-full py-2 px-3 text-xs font-semibold rounded-xl flex items-center justify-between border transition-all ${
                    isMuted 
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' 
                      : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-500'
                  }`}
                >
                  <span className="flex items-center space-x-1.5">
                    {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    <span>{isMuted ? '効果音：ミュート中' : '効果音：出力中'}</span>
                  </span>
                  <span className="text-[10px] uppercase font-bold font-mono">{isMuted ? 'OFF' : 'ON'}</span>
                </button>
              </div>

            </div>

            <div className="pt-4 border-t border-slate-700/20 text-center text-3xs text-slate-400 space-y-1">
              <p>香りと画面表示をリアルタイム変更中</p>
              <p className="opacity-80">フレグランス・パズル物理設計 β版</p>
            </div>
          </div>
        </div>
      )}

      {/* RENDER ACTIVE MODE WRAPPERS */}

      {/* 2. MAIN ACTIVE GAMEPLAY MODE DISPLAY */}
      {appMode === 'game' && !isGameStarted && (
        <div className="flex-1 w-full max-w-4xl mx-auto px-4 mt-4 md:mt-8 pb-12 flex flex-col justify-center items-center relative overflow-visible">
          {/* BACKGROUND BUBBLES */}
          <div className="absolute top-1/4 left-1/12 w-16 h-16 rounded-full bg-sky-400/20 blur-md animate-pulse pointer-events-none" />
          <div className="absolute top-1/3 right-1/10 w-24 h-24 rounded-full bg-amber-400/15 blur-lg animate-pulse pointer-events-none" />
          <div className="absolute bottom-1/4 left-1/4 w-32 h-32 rounded-full bg-indigo-400/10 blur-xl animate-pulse pointer-events-none" />
          <div className="absolute bottom-1/5 right-1/4 w-20 h-20 rounded-full bg-emerald-400/20 blur-md animate-pulse pointer-events-none" />

          {/* MAIN START CARD */}
          <div className={`p-5 md:p-7 rounded-3xl border backdrop-blur-md shadow-2xl max-w-lg w-full mx-auto text-center relative z-10 overflow-hidden transition-all duration-300 ${panelBgClass}`}>
            
            {/* GENERATED VISUAL ASSET AS TITLE LOGO */}
            <div className="flex justify-center mb-2.5 animate-fade-in">
              <img 
                src="/Gemini_Generated_Image_ivdgd4ivdgd4ivdg.png" 
                alt="つぶつぶ香り玉 メインビジュアル" 
                className="w-48 h-48 md:w-56 md:h-56 max-h-[22vh] object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* AESTHETIC DECORATIVE SPARKLING BEADS */}
            <div className="flex justify-center space-x-1.5 mb-3">
              {[0, 1, 2, 3].map((id) => {
                const colors = [
                  { mid: 'from-sky-400 to-sky-600', active: selectedTheme.id === 'savon' },
                  { mid: 'from-amber-400 to-amber-600', active: selectedTheme.id === 'citrus' },
                  { mid: 'from-purple-400 to-purple-600', active: selectedTheme.id === 'lavender' },
                  { mid: 'from-emerald-400 to-emerald-600', active: selectedTheme.id === 'forest' }
                ];
                return (
                  <div
                    key={id}
                    className={`w-3.5 h-3.5 rounded-full bg-gradient-to-br ${colors[id].mid} border border-white/60 shadow-lg animate-bounce`}
                    style={{ animationDelay: `${id * 0.15}s`, animationDuration: '1.5s' }}
                  />
                );
              })}
            </div>

            {/* APP TITLE (Sub-label only) */}
            <span className="text-[10px] font-bold text-indigo-500 font-mono tracking-widest block leading-none mt-1 uppercase">
              TSUBUTSUBU AROMA BEADS PUZZLE
            </span>

            <p className="text-xs text-slate-500 dark:text-slate-350 mt-2.5 max-w-sm mx-auto leading-relaxed">
              芳香剤のアロマ粒子を落として転がし、左右の壁を繋げて消去する、新感覚のリアル物理パズルゲーム。
            </p>

            {/* RULE INTRODUCTION */}
            <div className="mt-4 mb-4 text-left space-y-2.5 max-w-sm mx-auto">
              <div className="flex items-start space-x-3 bg-slate-50/50 dark:bg-slate-900/40 p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
                <div className="bg-indigo-500/10 text-indigo-500 p-1.5 rounded-lg border border-indigo-500/10 shrink-0">
                  <Smartphone size={14} />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-200">1. 指でねらって落とす</h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-450 mt-0.5 leading-relaxed">タップしたまま左右にドラッグして狙いを定め、指を離してアロマ粒子（ミノ）を落とします。</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-slate-50/50 dark:bg-slate-900/40 p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
                <div className="bg-indigo-500/10 text-indigo-500 p-1.5 rounded-lg border border-indigo-500/10 shrink-0">
                  <CheckCircle2 size={14} />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-200">2. コロコロと完全に静止したら</h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-450 mt-0.5 leading-relaxed">アロマ粒子が積まれたり、隙間に転がり込んだりして「完全に静止」した瞬間に、繋がりチェックが始まります。</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 bg-slate-50/50 dark:bg-slate-900/40 p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
                <div className="bg-indigo-500/10 text-indigo-500 p-1.5 rounded-lg border border-indigo-500/10 shrink-0">
                  <Layers size={14} />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-200">3. 壁から壁へ繋がると消去！</h4>
                  <p className="text-[10px] text-slate-400 dark:text-slate-450 mt-0.5 leading-relaxed">同じ色のアロマ粒子が「左の壁」から「右の壁」まで途切れずに一本道で繋がると、一気に消滅してスコア獲得！</p>
                </div>
              </div>
            </div>

            {/* DYNAMIC SCENT CHOICE IN MAIN SCREEN */}
            <div className="mb-4 max-w-sm mx-auto">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 text-center">
                お好みの香りで始める
              </span>
              <div className="grid grid-cols-4 gap-2">
                {SHIFT_THEMES.map((theme) => {
                  const isActive = selectedTheme.id === theme.id;
                  return (
                    <button
                      key={theme.id}
                      onClick={() => {
                        setSelectedTheme(theme);
                        soundRef.current?.playTick();
                      }}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all border outline-none ${
                        isActive
                          ? 'border-indigo-500 bg-indigo-500/10 scale-105 shadow-md shadow-indigo-500/10'
                          : 'border-slate-200/60 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 bg-transparent'
                      }`}
                      title={theme.desc}
                    >
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center shadow-inner relative"
                        style={{ background: `linear-gradient(135deg, ${theme.gradientFrom}, ${theme.gradientTo})` }}
                      >
                        <div
                          className="w-3.5 h-3.5 rounded-full shadow opacity-90"
                          style={{ backgroundColor: theme.beadColors[0] }}
                        />
                      </div>
                      <span className="text-[9px] font-sans font-bold text-slate-600 dark:text-slate-350 mt-1.5 tracking-tighter truncate w-full text-center">
                        {theme.labelJp.replace('フィールド', '').replace('オーチャード', '')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* START BUTTON */}
            <button
              onClick={() => {
                soundRef.current?.initCtx();
                soundRef.current?.playDrop();
                initGame();
                setIsGameStarted(true);
              }}
              className="py-3.5 px-10 bg-gradient-to-r from-emerald-500 via-indigo-600 to-purple-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold text-base tracking-widest uppercase rounded-full transition-all duration-305 transform hover:scale-105 active:scale-95 shadow-lg shadow-indigo-600/30 shrink-0 flex items-center justify-center space-x-2 w-full max-w-xs mx-auto animate-pulse cursor-pointer relative z-20"
              id="game-start-button"
            >
              <div className="flex flex-col items-center justify-center">
                <span className="text-sm tracking-wider">ゲームスタート</span>
                <span className="text-[10px] opacity-80 font-mono tracking-widest">GAME START</span>
              </div>
            </button>

          </div>
        </div>
      )}

      {/* 2. MAIN ACTIVE GAMEPLAY MODE DISPLAY */}
      {appMode === 'game' && isGameStarted && (
        <div className={`flex-1 w-full mx-auto px-4 mt-2 md:mt-3 mb-2 transition-all duration-500 max-h-[calc(100vh-100px)] overflow-hidden ${
          deviceMode === 'pc' 
            ? 'max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-5 items-center justify-center' 
            : 'max-w-md flex flex-col justify-center'
        }`}>
          
          {/* PC MODE: SCORE CARD COLUMN LEFT */}
          {deviceMode === 'pc' && (
            <div className="md:col-span-4 space-y-3 flex flex-col justify-center">
              {/* Score HUD Card for PC */}
              <div className={`p-4 rounded-2xl border backdrop-blur-md shadow-md ${panelBgClass}`}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-mono font-bold text-indigo-505 tracking-wider">GAMEPLAY HIGHLIGHTS</span>
                  <Award size={13} className="text-indigo-500" />
                </div>
                
                <div className="space-y-3">
                  <div>
                    <span className="text-[9px] font-mono text-slate-400 block tracking-widest uppercase">SCORE</span>
                    <span className="text-2xl font-black block font-mono tracking-tight leading-none text-indigo-600 dark:text-indigo-400">{score}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-250 dark:border-slate-700/60">
                    <div>
                      <span className="text-[9px] text-slate-400 block font-mono">HIGH SCORE</span>
                      <span className="text-xs font-bold block text-slate-700 dark:text-slate-200 font-mono">{highScore}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block font-mono">COMBO</span>
                      <span className="text-xs font-bold block text-indigo-500 dark:text-indigo-400 font-mono">{chainCount}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Short fragrance variations description */}
              <div className={`p-4 rounded-2xl border backdrop-blur-md shadow-md hidden md:block ${panelBgClass}`}>
                <span className="text-[9px] font-bold text-indigo-500 tracking-wider font-mono block">FRAGRANCE COLLECTION</span>
                <div className="mt-2 space-y-1.5">
                  <div className="flex justify-between text-[10px] border-b border-dashed border-slate-700/10 pb-1">
                    <span className="font-semibold text-sky-600 dark:text-sky-400 font-sans">クリーンサボン</span>
                    <span className="text-slate-400 font-sans text-3xs">清潔感・爽快感</span>
                  </div>
                  <div className="flex justify-between text-[10px] border-b border-dashed border-slate-700/10 pb-1">
                    <span className="font-semibold text-amber-500 font-sans">シトラスオーチャード</span>
                    <span className="text-slate-400 font-sans text-3xs">明るい柑橘系</span>
                  </div>
                  <div className="flex justify-between text-[10px] border-b border-dashed border-slate-700/10 pb-1">
                    <span className="font-semibold text-purple-500 font-sans">ラベンダーフィールド</span>
                    <span className="text-slate-400 font-sans text-3xs">心和らぐ紫</span>
                  </div>
                  <div className="flex justify-between text-[10px] pb-0.5">
                    <span className="font-semibold text-emerald-500 font-sans">フォレストスパ</span>
                    <span className="text-slate-400 font-sans text-3xs">静かなる森林</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PLAYFIELD CENTER FIELD */}
          <div className={`flex flex-col justify-center items-center ${deviceMode === 'pc' ? 'md:col-span-5' : 'w-full'}`}>
            
            {/* Playfield compact header in Mobile Mode with integrated NEXT */}
            {deviceMode === 'mobile' && (
              <div className={`w-full flex justify-between items-center rounded-xl p-2.5 border mb-2 backdrop-blur-md shadow ${panelBgClass}`}>
                <div className="flex items-center space-x-2.5">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-mono leading-none">SCORE</span>
                    <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 font-mono leading-none">{score}</span>
                  </div>
                  <div className="border-l border-slate-700/15 pl-2">
                    <span className="text-[9px] text-slate-400 block font-mono leading-none">COMBO</span>
                    <span className="text-xs font-bold text-indigo-500 font-mono leading-none">{chainCount}</span>
                  </div>
                </div>

                {/* Mobile external NEXT preview display */}
                <div className="flex items-center space-x-1.5 bg-slate-100/50 dark:bg-slate-900/50 px-2 py-0.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-800">
                  <span className="text-[9px] text-slate-405 font-bold font-mono tracking-wide">NEXT</span>
                  <div className="relative w-7 h-8 flex items-center justify-center">
                    {nextMinoRef.current && (
                      <div className="relative flex items-center justify-center scale-[0.45]">
                        {nextMinoRef.current.beads.map((b, bIdx) => {
                          const stylePalette = BEAD_COLOR_DEFINITIONS[b.color];
                          return (
                            <div
                              key={bIdx}
                              className="absolute rounded-full border border-white/60 shadow"
                              style={{
                                left: `calc(50% + ${b.rx * 0.7}px - 5px)`,
                                top: `calc(50% + ${b.ry * 0.7}px - 5px)`,
                                width: '10px',
                                height: '10px',
                                background: `radial-gradient(circle at 3px 3px, ${stylePalette.highlight}, ${stylePalette.colorMid} 45%, ${stylePalette.colorDark})`
                              }}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[9px] text-slate-400 block font-mono leading-none">HIGH</span>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-200 font-mono leading-none">{highScore}</span>
                </div>
              </div>
            )}

            {/* MAIN 1:2 ASPECT RATIO PHYSICS STAGE CANVAS */}
            <div className={`relative rounded-2xl overflow-hidden p-0.5 border-4 transition-all duration-300 shadow-2xl flex-shrink-0 ${
              isThemeLight ? 'border-slate-300/80 bg-white' : 'border-slate-700/85 bg-slate-900'
            }`}>
              <canvas
                id="aroma-canvas"
                ref={canvasRef}
                width={STAGE_WIDTH}
                height={STAGE_HEIGHT}
                style={{ width: `${STAGE_WIDTH}px`, height: `${STAGE_HEIGHT}px` }}
                className="block cursor-pointer outline-none rounded-xl"
                onTouchStart={handlePointerStart}
                onTouchMove={handlePointerMove}
                onTouchEnd={handlePointerRelease}
                onMouseDown={handlePointerStart}
                onMouseMove={handlePointerMove}
                onMouseUp={handlePointerRelease}
                onMouseLeave={handlePointerRelease}
              />

              {/* OVERLAY GAME OVER VIEW SCREEN */}
              {gameOver && (
                <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center z-20 backdrop-blur-xs">
                  <div className="bg-rose-500/25 text-rose-400 p-2.5 rounded-full mb-3 border border-rose-500/35">
                    <Flame size={24} />
                  </div>
                  <h3 className="text-base font-black text-rose-400 tracking-widest uppercase">GAME OVER</h3>
                  <p className="text-3xs text-slate-450 mt-1 mb-4 leading-relaxed max-w-[180px]">
                    アロマ粒子が上部のデッドラインを超えてしまいました
                  </p>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 mb-6 w-36">
                    <span className="text-3xs text-slate-400 block font-mono uppercase tracking-wider">SCORE</span>
                    <span className="text-base font-black text-amber-400 block font-mono">{score}</span>
                  </div>

                  <div className="flex flex-col space-y-2.5 w-full max-w-[150px]">
                    <button
                      onClick={() => {
                        initGame();
                        soundRef.current?.playTick();
                      }}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 rounded-lg transition-all flex items-center justify-center space-x-1.5 shadow-lg shadow-indigo-600/30"
                    >
                      <RotateCcw size={13} />
                      <span>もう一度プレイ</span>
                    </button>
                    <button
                      onClick={() => {
                        initGame();
                        setIsGameStarted(false);
                        soundRef.current?.playTick();
                      }}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-[11px] py-2 rounded-lg transition-all flex items-center justify-center space-x-1"
                    >
                      <span>タイトルへ戻る</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* PC MODE: NEXT MINO COLUMN RIGHT */}
          {deviceMode === 'pc' && (
            <div className="md:col-span-3 space-y-4 flex flex-col justify-center">
              <div className={`p-5 rounded-2xl border backdrop-blur-md shadow-md ${panelBgClass} flex flex-col items-center justify-center text-center`}>
                <span className="text-[10px] font-bold text-indigo-500 tracking-wider font-mono block mb-3 uppercase">NEXT MINO</span>
                
                {/* Visual NEXT preview frame */}
                <div className="relative w-28 h-36 flex items-center justify-center bg-slate-50/40 dark:bg-slate-900/60 rounded-xl border border-dashed border-slate-350 dark:border-slate-800 shadow-inner">
                  {nextMinoRef.current && (
                    <div className="relative flex items-center justify-center">
                      {nextMinoRef.current.beads.map((b, bIdx) => {
                        const stylePalette = BEAD_COLOR_DEFINITIONS[b.color];
                        return (
                          <div
                            key={bIdx}
                            className="absolute rounded-full border border-white/70 shadow"
                            style={{
                              left: `calc(50% + ${b.rx * 0.75}px - 7px)`,
                              top: `calc(50% + ${b.ry * 0.75}px - 7px)`,
                              width: '14px',
                              height: '14px',
                              background: `radial-gradient(circle at 4px 4px, ${stylePalette.highlight}, ${stylePalette.colorMid} 45%, ${stylePalette.colorDark})`
                            }}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
                
                <span className="text-3xs text-slate-400 mt-3 block font-sans">
                  次に出現するアロマ粒子
                </span>
              </div>
            </div>
          )}

        </div>
      )}

      {/* 3. DETAILED SPECIFICATIONS VIEWER MODE */}
      {appMode === 'spec' && (
        <div className="flex-1 max-w-5xl w-full mx-auto p-4 flex flex-col md:flex-row gap-4 overflow-hidden mt-2">
          {/* Side navigation panel */}
          <aside className={`w-full md:w-56 shrink-0 flex flex-col gap-1.5 p-3 rounded-2xl border backdrop-blur-md shadow-md ${panelBgClass}`}>
            <div className="text-[10px] font-bold text-indigo-500 px-2 py-1 uppercase tracking-wider font-mono">仕様書ファイル構成</div>
            {Object.entries(SPEC_FILES).map(([key, file]) => (
              <button
                key={key}
                onClick={() => {
                  setSelectedSpecTab(key as keyof typeof SPEC_FILES);
                  soundRef.current?.playTick();
                }}
                className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl transition-all flex items-center space-x-2 border ${
                  selectedSpecTab === key
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span className={selectedSpecTab === key ? 'text-white' : 'text-slate-400'}>{file.icon}</span>
                <span className="truncate">{file.title}</span>
              </button>
            ))}

            <div className="pt-4 mt-4 border-t border-slate-750/30">
              <span className="text-3xs text-emerald-500 bg-emerald-550/10 border border-emerald-500/15 px-2.5 py-1.5 rounded-xl flex items-center space-x-1 font-semibold justify-center">
                <CheckCircle2 size={11} className="text-emerald-500" />
                <span>設計合意 & 完全適合</span>
              </span>
            </div>
          </aside>

          {/* Markdown detail view container */}
          <main className="flex-1 bg-white text-slate-800 rounded-2xl border border-slate-200 shadow-xl overflow-y-auto max-h-[75vh]">
            <div className="p-6 md:p-8">
              {renderSpecMarkdown(SPEC_FILES[selectedSpecTab].content)}
            </div>
          </main>
        </div>
      )}

    </div>
  );
}
