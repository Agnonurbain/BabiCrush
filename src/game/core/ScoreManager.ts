import { EventBus, EVENTS } from '../../shared/EventBus';

export class ScoreManager {
    private score: number = 0;
    private cascadeCount: number = 0;
    private targetScore: number = 5000;
    private isLevelComplete: boolean = false;

    public reset() {
        this.score = 0;
        this.cascadeCount = 0;
        this.isLevelComplete = false;
        EventBus.emit(EVENTS.SCORE_UPDATED, this.score);
    }

    public incrementCascade() {
        this.cascadeCount++;
    }

    public resetCascade() {
        this.cascadeCount = 0;
    }

    public getCascadeCount(): number {
        return this.cascadeCount;
    }

    public calculateAndAddScore(basePoints: number, matchSize: number): number {
        let matchMultiplier = 1;
        if (matchSize === 4) matchMultiplier = 1.5;
        if (matchSize >= 5) matchMultiplier = 2.0;

        let cascadeMultiplier = 1;
        if (this.cascadeCount === 1) cascadeMultiplier = 1.25;
        else if (this.cascadeCount === 2) cascadeMultiplier = 1.5;
        else if (this.cascadeCount >= 3) cascadeMultiplier = 2.0;

        const pointsEarned = Math.floor((basePoints * matchSize) * matchMultiplier * cascadeMultiplier);
        this.score += pointsEarned;
        
        EventBus.emit(EVENTS.SCORE_UPDATED, this.score);
        
        if (this.score >= this.targetScore && !this.isLevelComplete) {
            this.isLevelComplete = true;
            EventBus.emit(EVENTS.LEVEL_COMPLETE);
        }
        
        return pointsEarned;
    }
    
    public getScore() { return this.score; }
    public getTargetScore() { return this.targetScore; }
}


