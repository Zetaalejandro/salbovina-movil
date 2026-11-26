import { describe, expect, it } from 'vitest'
import { parseLoginIdentifier } from '../src/infrastructure/login-identifier'

describe('login by email or Colombian mobile', () => {
  it('normalizes usernames without mapping them to client-side email addresses', () => {
    for(const value of ['SALBOVINA','salbovina',' SalBoViNa '])expect(parseLoginIdentifier(value)).toEqual({username:'salbovina'})
    for(const value of ['sa','a'.repeat(33),'sal bovina',"admin'--"])expect(parseLoginIdentifier(value)).toBeNull()
  })
  it('accepts an email without changing an existing account', () => {
    expect(parseLoginIdentifier(' admin@example.com ')).toEqual({email:'admin@example.com'})
  })
  it('accepts a Colombian mobile number in local and international forms', () => {
    expect(parseLoginIdentifier('3001234567')).toEqual({phone:'+573001234567'})
    expect(parseLoginIdentifier('573001234567')).toEqual({phone:'+573001234567'})
    expect(parseLoginIdentifier('+57 300 123 4567')).toEqual({phone:'+573001234567'})
  })
  it('rejects invalid identifiers', () => {
    for(const value of ['', '12345', '32112345', '1234567890', 'user@', '+5933001234567']){
      expect(parseLoginIdentifier(value)).toBeNull()
    }
  })
})
