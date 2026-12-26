export class MovingAverage {
  private windowSize: number;
  private samples: number[] = [];

  constructor(windowSize: number) {
    this.windowSize = windowSize;
  }

  public add(value: number) {
    this.samples.push(value);
    if (this.samples.length > this.windowSize) {
      this.samples.shift();
    }
  }

  public getAverage(): number {
    if (this.samples.length === 0) return 0;
    const sum = this.samples.reduce((a, b) => a + b, 0);
    return sum / this.samples.length;
  }
}

export class VerticalSpeedCalculator {
  private history: { time: number; altitude: number }[] = [];
  private windowDurationMs = 15000; // Look back up to 15 seconds for robust trend

  public addSample(altitude: number, timestampMs: number) {
    this.history.push({ time: timestampMs, altitude });
    // Remove samples older than the window
    this.history = this.history.filter(s => timestampMs - s.time <= this.windowDurationMs);
  }

  public getVerticalSpeedPerMinute(): number {
    if (this.history.length < 2) return 0;

    const oldest = this.history[0];
    const newest = this.history[this.history.length - 1];

    const timeDiffMs = newest.time - oldest.time;
    if (timeDiffMs === 0) return 0;

    const altDiff = newest.altitude - oldest.altitude;
    
    // speed is m/s
    const mps = altDiff / (timeDiffMs / 1000);
    
    // return m/min
    return mps * 60;
  }
}
