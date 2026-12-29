import { describe, expect, test } from 'vitest';
import Converter, { IConverterConfig } from '../src/index';
import TestCases from './testcases.json';
import zhCharMapping from './utils/zhCharsMapping';

test.each([
  ['00', '0'],
  ['07', '7'],
  ['007', '7'],
  ['0012', '12'],
  ['0100', '100'],
  ['01000', '1000'],
  ['010000', '10000'],
  ['-00', '-0'],
  ['-007', '-7'],
  ['+０，００７', '+7'],
  ['0009007199254740993', '9007199254740993'],
])('ignores redundant leading zeros in %s', (padded, unpadded) => {
  expect(Converter(padded)).toBe(Converter(unpadded));
  expect(Converter(padded, { caseType: 'lower' })).toBe(Converter(unpadded, { caseType: 'lower' }));
});

for (const testset of TestCases) {
  describe(testset.set, () => {
    for (const [tNumber, eValue] of Object.entries(testset.data)) {
      test(`(String) ${tNumber} -> ${eValue}`, () => {
        const aValue = Converter(tNumber, <IConverterConfig>(testset.options || {}));
        expect(aValue).toEqual(eValue);
      });

      // to simple
      const toSimple = (<string>eValue)
        .split('')
        .map((c) => zhCharMapping[c] || c)
        .join('');
      test(`(Simple) ${tNumber} -> ${toSimple}`, () => {
        const opt = <IConverterConfig>{ ...(testset.options || {}), lang: 'zh-cn' };
        const sValue = Converter(tNumber, opt);
        expect(sValue).toEqual(toSimple);
      });

      // to Number
      if (!tNumber.startsWith('+')) {
        const noComma = tNumber.replace(/,/g, '');
        const toNumber = Number(noComma);
        if (toNumber <= Number.MAX_SAFE_INTEGER && !Number.isNaN(toNumber)) {
          test(`(Number) ${toNumber.toString()} -> ${eValue}`, () => {
            const opts = <IConverterConfig>(testset.options || {});
            const nValue = Converter(toNumber, opts);
            expect(nValue).toEqual(eValue);
          });
        } else if (BigInt) {
          const toBigInt = BigInt(noComma);
          test(`(BigInt) ${toBigInt.toString()} -> ${eValue}`, () => {
            const opts = <IConverterConfig>(testset.options || {});
            const nValue = Converter(toBigInt, opts);
            expect(nValue).toEqual(eValue);
          });
        }
      }
    }
  });
}
