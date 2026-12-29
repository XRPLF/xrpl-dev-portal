# Serializes issued currency amounts from string number representations,
# matching the precision of the XRP Ledger.

import re
from decimal import getcontext, Decimal

class IssuedAmount:
    MIN_MANTISSA = 10**15
    MAX_MANTISSA = 10**16 - 1
    MIN_EXP = -96
    MAX_EXP = 80
    def __init__(self, strnum):
        self.context = getcontext()
        self.context.prec = 15
        self.context.Emin = self.MIN_EXP
        self.context.Emax = self.MAX_EXP

        self.dec = Decimal(strnum)

    def to_bytes(self):
        if self.dec.is_zero():
            return self.canonical_zero_serial()

        # Convert components to integers ---------------------------------------
        sign, digits, exp = self.dec.as_tuple()
        mantissa = int("".join([str(d) for d in digits]))

        # Canonicalize to expected range ---------------------------------------
        while mantissa < self.MIN_MANTISSA and exp > self.MIN_EXP:
            mantissa *= 10
            exp -= 1

        while mantissa > self.MAX_MANTISSA:
            if exp >= self.MAX_EXP:
                raise ValueError("amount overflow")
            mantissa //= 10
            exp += 1

        if exp < self.MIN_EXP or mantissa < self.MIN_MANTISSA:
            # Round to zero
            return self.canonical_zero_serial()

        if exp > self.MAX_EXP or mantissa > self.MAX_MANTISSA:
            raise ValueError("amount overflow")

        # Convert to bytes -----------------------------------------------------
        serial = 0x8000000000000000 # "Not XRP" bit set
        if sign == 0:
            serial |= 0x4000000000000000 # "Is positive" bit set
        serial |= ((exp+97) << 54) # next 8 bits are exponent
        serial |= mantissa # last 54 bits are mantissa

        return serial.to_bytes(8, byteorder="big", signed=False)


    def canonical_zero_serial(self):
        """
        Returns canonical format for zero (a special case):
        - "Not XRP" bit = 1
        - Everything else is zeroes
        - Arguably this means it's canonically written as "negative zero"
          because the encoding usually uses 1 for positive.
        """
        return (0x8000000000000000).to_bytes(8, byteorder="big", signed=False)


class XRPLNumber:
    """
    Serializes a Number-type field: a 64-bit signed mantissa followed by a
    32-bit signed exponent, both big-endian. The mantissa is normalized into
    the range 10^18 to 10^19-1, then cut down by one more digit if it doesn't
    fit in a signed 64-bit integer. Zero is a mantissa of 0 with the lowest
    possible exponent.
    """
    MIN_MANTISSA = 10**18
    MAX_MANTISSA = 10**19 - 1
    MAX_INT64 = 2**63 - 1
    MIN_EXP = -32768
    MAX_EXP = 32768
    ZERO_EXP = -2**31
    NUMBER_REGEX = re.compile(
        r"([-+]?)(0|[1-9][0-9]*)(?:\.([0-9]+))?(?:[eE]([-+]?[0-9]+))?")

    def __init__(self, strnum):
        match = self.NUMBER_REGEX.fullmatch(str(strnum))
        if not match:
            raise ValueError("Invalid Number: %s" % strnum)
        sign, int_part, frac_part, exp_part = match.groups()
        frac_part = frac_part or ""
        self.negative = (sign == "-")
        self.mantissa = int(int_part + frac_part)
        self.exponent = int(exp_part or 0) - len(frac_part)

    def normalize(self):
        """
        Returns (mantissa, exponent) in canonical form, rounding to nearest
        (ties to even) if digits have to be dropped.
        """
        m = self.mantissa
        exp = self.exponent
        if m == 0:
            return 0, self.ZERO_EXP

        while m < self.MIN_MANTISSA and exp > self.MIN_EXP:
            m *= 10
            exp -= 1

        # Work out how many digits to drop, then round once from the full value
        drop = 0
        while m // 10**drop > self.MAX_MANTISSA:
            drop += 1
        if m // 10**drop > self.MAX_INT64:
            drop += 1
        rounded = self.round_digits(m, drop)
        if rounded > self.MAX_INT64:
            # Rounding up carried past the 64-bit limit
            drop += 1
            rounded = self.round_digits(m, drop)
        m = rounded
        exp += drop

        if exp < self.MIN_EXP:
            return 0, self.ZERO_EXP
        if exp > self.MAX_EXP:
            raise ValueError("Number overflow")

        if self.negative:
            m = -m
        return m, exp

    @staticmethod
    def round_digits(m, drop):
        if drop == 0:
            return m
        q, r = divmod(m, 10**drop)
        half = 5 * 10**(drop - 1)
        if r > half or (r == half and q % 2 == 1):
            q += 1
        return q

    def to_bytes(self):
        mantissa, exponent = self.normalize()
        return (mantissa.to_bytes(8, byteorder="big", signed=True) +
                exponent.to_bytes(4, byteorder="big", signed=True))
