export const degreesLat = (radians: number): number => {
    return radians * (180 / Math.PI);
};

export const degreesLong = (radians: number): number => {
    let degrees = radians * (180 / Math.PI);
    while (degrees <= -180) degrees += 360;
    while (degrees > 180) degrees -= 360;
    return degrees;
};
