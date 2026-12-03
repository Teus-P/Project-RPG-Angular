import {Injectable, signal} from '@angular/core';
import { AdvantageMode} from "../../model/skirmish/advantage-mode.model";
import {HttpClient} from "@angular/common/http";
import {firstValueFrom} from "rxjs";
import {environment} from "../../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class AdvantageModeService {
  readonly mode = signal<AdvantageMode>('CHARACTER');

  constructor(private http: HttpClient) {
    firstValueFrom(this.http.get<{ mode: AdvantageMode }>(`${environment.apiUrl}/advantageMode`))
      .then(response => this.mode.set(response.mode))
      .catch(() => undefined);
  }

  async change(mode: AdvantageMode) {
    const response = await firstValueFrom(
      this.http.post<{ mode: AdvantageMode }>(`${environment.apiUrl}/advantageMode`, {mode}));
    this.mode.set(response.mode);
  }
}
