import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from '@jest/globals';
import { Factura } from './factura';

describe('Factura', () => {
  let service: Factura;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Factura);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
