import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface DataRow {
  prevReading: number;
  presentReading: number;
  averageConsumption: number;
  entitlement: number;
  unitsConsumed: number;
}

interface TrainingResult {
  mae: number;
  r2Score: number;
  datasetSize: number;
  featureImportance: { feature: string; importance: number }[];
  samplePredictions: { actual: number; predicted: number; error: number }[];
}

function parseCSV(csvPath: string): DataRow[] {
  const content = fs.readFileSync(csvPath, "utf-8");
  const lines = content.trim().split("\n");
  const rows: DataRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",");
    if (cols.length < 10) continue;
    const row: DataRow = {
      prevReading: parseFloat(cols[2]),
      presentReading: parseFloat(cols[3]),
      averageConsumption: parseFloat(cols[5]),
      entitlement: parseFloat(cols[6]),
      unitsConsumed: parseFloat(cols[4]),
    };
    if (!isNaN(row.unitsConsumed) && !isNaN(row.prevReading)) {
      rows.push(row);
    }
  }
  return rows;
}

class SimpleRandomForest {
  private trees: DecisionTree[] = [];
  private numTrees = 20;

  fit(X: number[][], y: number[]): void {
    this.trees = [];
    for (let i = 0; i < this.numTrees; i++) {
      const { sampledX, sampledY } = this.bootstrap(X, y);
      const tree = new DecisionTree(5, 2);
      tree.fit(sampledX, sampledY);
      this.trees.push(tree);
    }
  }

  predict(x: number[]): number {
    const preds = this.trees.map((t) => t.predict(x));
    return preds.reduce((a, b) => a + b, 0) / preds.length;
  }

  private bootstrap(X: number[][], y: number[]): { sampledX: number[][]; sampledY: number[] } {
    const n = X.length;
    const sampledX: number[][] = [];
    const sampledY: number[] = [];
    for (let i = 0; i < n; i++) {
      const idx = Math.floor(Math.random() * n);
      sampledX.push(X[idx]);
      sampledY.push(y[idx]);
    }
    return { sampledX, sampledY };
  }

  featureImportances(numFeatures: number): number[] {
    const importances = Array(numFeatures).fill(0);
    for (const tree of this.trees) {
      const treeImportances = tree.featureImportances(numFeatures);
      for (let i = 0; i < numFeatures; i++) {
        importances[i] += treeImportances[i];
      }
    }
    const total = importances.reduce((a, b) => a + b, 0);
    return importances.map((v) => (total > 0 ? v / total : 1 / numFeatures));
  }
}

class DecisionTree {
  private maxDepth: number;
  private minSamples: number;
  private root: TreeNode | null = null;

  constructor(maxDepth: number, minSamples: number) {
    this.maxDepth = maxDepth;
    this.minSamples = minSamples;
  }

  fit(X: number[][], y: number[]): void {
    this.root = this.buildTree(X, y, 0);
  }

  predict(x: number[]): number {
    return this.predictNode(this.root!, x);
  }

  featureImportances(numFeatures: number): number[] {
    const importances = Array(numFeatures).fill(0);
    this.collectImportances(this.root, importances);
    return importances;
  }

  private collectImportances(node: TreeNode | null, importances: number[]): void {
    if (!node || node.isLeaf) return;
    importances[node.featureIndex!] += node.gain!;
    this.collectImportances(node.left, importances);
    this.collectImportances(node.right, importances);
  }

  private predictNode(node: TreeNode, x: number[]): number {
    if (node.isLeaf) return node.value!;
    if (x[node.featureIndex!] <= node.threshold!) {
      return this.predictNode(node.left!, x);
    }
    return this.predictNode(node.right!, x);
  }

  private buildTree(X: number[][], y: number[], depth: number): TreeNode {
    if (depth >= this.maxDepth || X.length < this.minSamples) {
      return { isLeaf: true, value: mean(y) };
    }

    const { featureIndex, threshold, gain } = this.bestSplit(X, y);

    if (gain <= 0) {
      return { isLeaf: true, value: mean(y) };
    }

    const leftIdx: number[] = [];
    const rightIdx: number[] = [];
    for (let i = 0; i < X.length; i++) {
      if (X[i][featureIndex] <= threshold) leftIdx.push(i);
      else rightIdx.push(i);
    }

    if (leftIdx.length === 0 || rightIdx.length === 0) {
      return { isLeaf: true, value: mean(y) };
    }

    const leftX = leftIdx.map((i) => X[i]);
    const leftY = leftIdx.map((i) => y[i]);
    const rightX = rightIdx.map((i) => X[i]);
    const rightY = rightIdx.map((i) => y[i]);

    return {
      isLeaf: false,
      featureIndex,
      threshold,
      gain,
      left: this.buildTree(leftX, leftY, depth + 1),
      right: this.buildTree(rightX, rightY, depth + 1),
    };
  }

  private bestSplit(X: number[][], y: number[]): { featureIndex: number; threshold: number; gain: number } {
    const numFeatures = X[0].length;
    let bestGain = -Infinity;
    let bestFeature = 0;
    let bestThreshold = 0;
    const parentVar = variance(y);

    for (let f = 0; f < numFeatures; f++) {
      const values = [...new Set(X.map((r) => r[f]))].sort((a, b) => a - b);
      for (let t = 0; t < values.length - 1; t++) {
        const threshold = (values[t] + values[t + 1]) / 2;
        const leftY = y.filter((_, i) => X[i][f] <= threshold);
        const rightY = y.filter((_, i) => X[i][f] > threshold);
        if (leftY.length === 0 || rightY.length === 0) continue;
        const gain =
          parentVar -
          (leftY.length / y.length) * variance(leftY) -
          (rightY.length / y.length) * variance(rightY);
        if (gain > bestGain) {
          bestGain = gain;
          bestFeature = f;
          bestThreshold = threshold;
        }
      }
    }

    return { featureIndex: bestFeature, threshold: bestThreshold, gain: bestGain };
  }
}

interface TreeNode {
  isLeaf: boolean;
  value?: number;
  featureIndex?: number;
  threshold?: number;
  gain?: number;
  left?: TreeNode;
  right?: TreeNode;
}

function mean(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function variance(arr: number[]): number {
  if (arr.length === 0) return 0;
  const m = mean(arr);
  return arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length;
}

let model: SimpleRandomForest | null = null;
let trainingResult: TrainingResult | null = null;
let isTraining = false;

function getDatasetPath(): string {
  const candidates = [
    path.resolve(__dirname, "../../../../../attached_assets/urjadrishti_dataset_1000_1778303360513.csv"),
    path.resolve(__dirname, "../../../../attached_assets/urjadrishti_dataset_1000_1778303360513.csv"),
    path.resolve(process.cwd(), "attached_assets/urjadrishti_dataset_1000_1778303360513.csv"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Dataset not found");
}

export async function trainModel(): Promise<TrainingResult> {
  if (trainingResult) return trainingResult;
  if (isTraining) {
    await new Promise((r) => setTimeout(r, 500));
    if (trainingResult) return trainingResult;
  }

  isTraining = true;
  const csvPath = getDatasetPath();
  const data = parseCSV(csvPath);

  const X = data.map((d) => [d.prevReading, d.averageConsumption, d.entitlement]);
  const y = data.map((d) => d.unitsConsumed);

  const splitIdx = Math.floor(data.length * 0.8);
  const trainX = X.slice(0, splitIdx);
  const trainY = y.slice(0, splitIdx);
  const testX = X.slice(splitIdx);
  const testY = y.slice(splitIdx);

  model = new SimpleRandomForest();
  model.fit(trainX, trainY);

  const predictions = testX.map((x) => model!.predict(x));
  const mae = predictions.reduce((acc, pred, i) => acc + Math.abs(pred - testY[i]), 0) / predictions.length;

  const meanY = mean(testY);
  const ssTot = testY.reduce((a, v) => a + (v - meanY) ** 2, 0);
  const ssRes = predictions.reduce((a, pred, i) => a + (pred - testY[i]) ** 2, 0);
  const r2Score = 1 - ssRes / ssTot;

  const importances = model.featureImportances(3);
  const featureNames = ["prev_reading", "average_consumption", "entitlement"];
  const featureImportance = featureNames.map((f, i) => ({
    feature: f,
    importance: Math.round(importances[i] * 1000) / 1000,
  }));

  const samplePredictions = testX.slice(0, 10).map((x, i) => ({
    actual: testY[i],
    predicted: Math.round(predictions[i] * 10) / 10,
    error: Math.round(Math.abs(predictions[i] - testY[i]) * 10) / 10,
  }));

  trainingResult = {
    mae: Math.round(mae * 100) / 100,
    r2Score: Math.round(r2Score * 1000) / 1000,
    datasetSize: data.length,
    featureImportance,
    samplePredictions,
  };

  isTraining = false;
  return trainingResult;
}

export function predictUnits(prevReading: number, averageConsumption: number): number {
  if (!model) {
    const entitlement = Math.min(averageConsumption * 1.1, 200);
    return Math.min(averageConsumption * (0.9 + Math.random() * 0.3), entitlement);
  }
  const entitlement = Math.min(averageConsumption * 1.1, 200);
  const predicted = model.predict([prevReading, averageConsumption, entitlement]);
  return Math.max(1, Math.round(predicted * 10) / 10);
}

trainModel().catch(() => {});
