import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturaPreview } from './factura-preview';

describe('FacturaPreview', () => {
  let component: FacturaPreview;
  let fixture: ComponentFixture<FacturaPreview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FacturaPreview],
    }).compileComponents();

    fixture = TestBed.createComponent(FacturaPreview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
