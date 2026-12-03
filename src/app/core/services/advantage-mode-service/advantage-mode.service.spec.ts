import {TestBed} from '@angular/core/testing'
import {provideHttpClient} from '@angular/common/http'
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing'
import {environment} from '../../../../environments/environment'
import {AdvantageModeService} from './advantage-mode.service'

describe('AdvantageModeService', () => {
  const url = `${environment.apiUrl}/advantageMode`
  const settle = () => new Promise(resolve => setTimeout(resolve))
  let http: HttpTestingController

  beforeEach(() => {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]})
    http = TestBed.inject(HttpTestingController)
  })

  afterEach(() => http.verify())

  const createWithServerMode = async (mode: 'CHARACTER' | 'GROUP') => {
    const service = TestBed.inject(AdvantageModeService)
    http.expectOne(url).flush({mode})
    await settle()
    return service
  }

  it('starts in the character mode before the server answers', () => {
    const service = TestBed.inject(AdvantageModeService)

    expect(service.mode()).toBe('CHARACTER')
    http.expectOne(url).flush({mode: 'CHARACTER'})
  })

  it('takes the mode from the server', async () => {
    const service = await createWithServerMode('GROUP')

    expect(service.mode()).toBe('GROUP')
  })

  it('keeps the character mode when the server cannot be reached', async () => {
    const service = TestBed.inject(AdvantageModeService)

    http.expectOne(url).flush('error', {status: 500, statusText: 'Server Error'})
    await settle()

    expect(service.mode()).toBe('CHARACTER')
  })

  it('change posts the mode and uses the answer of the server', async () => {
    const service = await createWithServerMode('CHARACTER')

    const pending = service.change('GROUP')
    const request = http.expectOne(url)
    expect(request.request.method).toBe('POST')
    expect(request.request.body).toEqual({mode: 'GROUP'})
    request.flush({mode: 'GROUP'})
    await pending

    expect(service.mode()).toBe('GROUP')
  })

  it('change leaves the mode as it was when the request fails', async () => {
    const service = await createWithServerMode('CHARACTER')

    const pending = service.change('GROUP')
    http.expectOne(url).flush('error', {status: 500, statusText: 'Server Error'})

    await expectAsync(pending).toBeRejected()
    expect(service.mode()).toBe('CHARACTER')
  })
})
