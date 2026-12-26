export class AltitudeKalmanFilter {
  // State: [altitude, barometer_bias]
  private x: [number, number] = [0, 0];
  
  // Covariance matrix
  private P: [[number, number], [number, number]] = [
    [100, 0],
    [0, 100]
  ];

  // Process noise (Q)
  // qBias: Variance of barometer bias change (very slow atmospheric drift)
  private qBias = 0.0001;

  constructor(initialAltitude: number) {
    this.x = [initialAltitude, 0];
  }

  // Predict step
  public predict(dt: number, isMoving: boolean) {
    // Altitude process noise: large if moving (allows altitude to change quickly)
    // tiny if stationary (locks the altitude down tightly)
    const qAlt = isMoving ? 0.5 : 0.005;
    
    // State transition is identity: x_k|k-1 = x_k-1|k-1
    // P_k|k-1 = P_k-1|k-1 + Q
    this.P[0][0] += qAlt * dt;
    this.P[1][1] += this.qBias * dt;
  }

  // Update with GPS measurement (absolute altitude)
  public updateGPS(measuredAlt: number, rGps: number = 10) {
    // Outlier rejection: if GPS jumps massively (e.g. 50m instantly), we dynamically increase measurement noise to ignore it
    const diff = Math.abs(measuredAlt - this.x[0]);
    if (diff > 50) {
      rGps += 1000; // Heavily discount this measurement
    }

    // H = [1, 0] (measures only altitude)
    const y = measuredAlt - this.x[0];
    
    // S = H*P*H^T + R = P[0][0] + R
    const S = this.P[0][0] + rGps;
    
    // K = P*H^T * S^-1 = [P[0][0]/S, P[1][0]/S]^T
    const K0 = this.P[0][0] / S;
    const K1 = this.P[1][0] / S;
    
    // x = x + K*y
    this.x[0] += K0 * y;
    this.x[1] += K1 * y;
    
    // P = (I - K*H)*P
    const p00 = this.P[0][0];
    const p01 = this.P[0][1];
    
    this.P[0][0] -= K0 * p00;
    this.P[0][1] -= K0 * p01;
    this.P[1][0] -= K1 * p00;
    this.P[1][1] -= K1 * p01;
  }

  // Update with Barometer measurement (relative altitude)
  public updateBaro(measuredPressureAlt: number, rBaro: number = 0.5) {
    // H = [1, 1] (barometer altitude is true altitude + atmospheric bias)
    const y = measuredPressureAlt - (this.x[0] + this.x[1]);
    
    // S = H*P*H^T + R = P00 + P01 + P10 + P11 + R
    const S = this.P[0][0] + this.P[0][1] + this.P[1][0] + this.P[1][1] + rBaro;
    
    // K = P*H^T * S^-1
    const K0 = (this.P[0][0] + this.P[0][1]) / S;
    const K1 = (this.P[1][0] + this.P[1][1]) / S;
    
    // x = x + K*y
    this.x[0] += K0 * y;
    this.x[1] += K1 * y;
    
    // P = (I - K*H)*P
    const p00 = this.P[0][0], p01 = this.P[0][1];
    const p10 = this.P[1][0], p11 = this.P[1][1];
    
    this.P[0][0] = p00 - K0 * (p00 + p10);
    this.P[0][1] = p01 - K0 * (p01 + p11);
    this.P[1][0] = p10 - K1 * (p00 + p10);
    this.P[1][1] = p11 - K1 * (p01 + p11);
  }

  public getAltitude(): number {
    return this.x[0];
  }
}
