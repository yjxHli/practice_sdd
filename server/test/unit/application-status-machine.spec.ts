import { ApplicationStatus } from '../../src/modules/applications/domain/application.types';
import { canTransition, transition } from '../../src/modules/applications/domain/application-status-machine.service';

describe('canTransition', () => {
  describe('APPLIED -> *', () => {
    it('APPLIED -> VIEWED is allowed', () => {
      expect(canTransition(ApplicationStatus.APPLIED, ApplicationStatus.VIEWED)).toBe(true);
    });

    it('APPLIED -> NOT_SUITABLE is allowed', () => {
      expect(canTransition(ApplicationStatus.APPLIED, ApplicationStatus.NOT_SUITABLE)).toBe(true);
    });

    it('APPLIED -> WITHDRAWN is allowed', () => {
      expect(canTransition(ApplicationStatus.APPLIED, ApplicationStatus.WITHDRAWN)).toBe(true);
    });

    it('APPLIED -> INTERVIEW_INVITED is not allowed', () => {
      expect(canTransition(ApplicationStatus.APPLIED, ApplicationStatus.INTERVIEW_INVITED)).toBe(false);
    });

    it('APPLIED -> OFFER_SENT is not allowed', () => {
      expect(canTransition(ApplicationStatus.APPLIED, ApplicationStatus.OFFER_SENT)).toBe(false);
    });

    it('APPLIED -> OFFER_ACCEPTED is not allowed', () => {
      expect(canTransition(ApplicationStatus.APPLIED, ApplicationStatus.OFFER_ACCEPTED)).toBe(false);
    });
  });

  describe('VIEWED -> *', () => {
    it('VIEWED -> INTERVIEW_INVITED is allowed', () => {
      expect(canTransition(ApplicationStatus.VIEWED, ApplicationStatus.INTERVIEW_INVITED)).toBe(true);
    });

    it('VIEWED -> NOT_SUITABLE is allowed', () => {
      expect(canTransition(ApplicationStatus.VIEWED, ApplicationStatus.NOT_SUITABLE)).toBe(true);
    });

    it('VIEWED -> APPLIED is not allowed (backwards)', () => {
      expect(canTransition(ApplicationStatus.VIEWED, ApplicationStatus.APPLIED)).toBe(false);
    });

    it('VIEWED -> OFFER_SENT is not allowed', () => {
      expect(canTransition(ApplicationStatus.VIEWED, ApplicationStatus.OFFER_SENT)).toBe(false);
    });
  });

  describe('INTERVIEW_INVITED -> *', () => {
    it('INTERVIEW_INVITED -> INTERVIEW_PASSED is allowed', () => {
      expect(canTransition(ApplicationStatus.INTERVIEW_INVITED, ApplicationStatus.INTERVIEW_PASSED)).toBe(true);
    });

    it('INTERVIEW_INVITED -> NOT_SUITABLE is allowed', () => {
      expect(canTransition(ApplicationStatus.INTERVIEW_INVITED, ApplicationStatus.NOT_SUITABLE)).toBe(true);
    });

    it('INTERVIEW_INVITED -> OFFER_SENT is not allowed', () => {
      expect(canTransition(ApplicationStatus.INTERVIEW_INVITED, ApplicationStatus.OFFER_SENT)).toBe(false);
    });

    it('INTERVIEW_INVITED -> APPLIED is not allowed (backwards)', () => {
      expect(canTransition(ApplicationStatus.INTERVIEW_INVITED, ApplicationStatus.APPLIED)).toBe(false);
    });
  });

  describe('INTERVIEW_PASSED -> *', () => {
    it('INTERVIEW_PASSED -> OFFER_SENT is allowed', () => {
      expect(canTransition(ApplicationStatus.INTERVIEW_PASSED, ApplicationStatus.OFFER_SENT)).toBe(true);
    });

    it('INTERVIEW_PASSED -> NOT_SUITABLE is allowed', () => {
      expect(canTransition(ApplicationStatus.INTERVIEW_PASSED, ApplicationStatus.NOT_SUITABLE)).toBe(true);
    });

    it('INTERVIEW_PASSED -> OFFER_ACCEPTED is not allowed', () => {
      expect(canTransition(ApplicationStatus.INTERVIEW_PASSED, ApplicationStatus.OFFER_ACCEPTED)).toBe(false);
    });

    it('INTERVIEW_PASSED -> APPLIED is not allowed (backwards)', () => {
      expect(canTransition(ApplicationStatus.INTERVIEW_PASSED, ApplicationStatus.APPLIED)).toBe(false);
    });
  });

  describe('OFFER_SENT -> *', () => {
    it('OFFER_SENT -> OFFER_ACCEPTED is allowed', () => {
      expect(canTransition(ApplicationStatus.OFFER_SENT, ApplicationStatus.OFFER_ACCEPTED)).toBe(true);
    });

    it('OFFER_SENT -> OFFER_DECLINED is allowed', () => {
      expect(canTransition(ApplicationStatus.OFFER_SENT, ApplicationStatus.OFFER_DECLINED)).toBe(true);
    });

    it('OFFER_SENT -> INTERVIEW_INVITED is not allowed', () => {
      expect(canTransition(ApplicationStatus.OFFER_SENT, ApplicationStatus.INTERVIEW_INVITED)).toBe(false);
    });

    it('OFFER_SENT -> NOT_SUITABLE is not allowed', () => {
      expect(canTransition(ApplicationStatus.OFFER_SENT, ApplicationStatus.NOT_SUITABLE)).toBe(false);
    });
  });

  describe('TERMINAL state: OFFER_ACCEPTED -> *', () => {
    Object.values(ApplicationStatus).forEach((target) => {
      it(`OFFER_ACCEPTED -> ${target} is not allowed`, () => {
        expect(canTransition(ApplicationStatus.OFFER_ACCEPTED, target)).toBe(false);
      });
    });
  });

  describe('TERMINAL state: OFFER_DECLINED -> *', () => {
    Object.values(ApplicationStatus).forEach((target) => {
      it(`OFFER_DECLINED -> ${target} is not allowed`, () => {
        expect(canTransition(ApplicationStatus.OFFER_DECLINED, target)).toBe(false);
      });
    });
  });

  describe('TERMINAL state: NOT_SUITABLE -> *', () => {
    Object.values(ApplicationStatus).forEach((target) => {
      it(`NOT_SUITABLE -> ${target} is not allowed`, () => {
        expect(canTransition(ApplicationStatus.NOT_SUITABLE, target)).toBe(false);
      });
    });
  });

  describe('TERMINAL state: WITHDRAWN -> *', () => {
    Object.values(ApplicationStatus).forEach((target) => {
      it(`WITHDRAWN -> ${target} is not allowed`, () => {
        expect(canTransition(ApplicationStatus.WITHDRAWN, target)).toBe(false);
      });
    });
  });
});

describe('transition', () => {
  it('should return target status on valid transition', () => {
    expect(transition(ApplicationStatus.APPLIED, ApplicationStatus.VIEWED)).toBe(ApplicationStatus.VIEWED);
    expect(transition(ApplicationStatus.VIEWED, ApplicationStatus.INTERVIEW_INVITED)).toBe(ApplicationStatus.INTERVIEW_INVITED);
    expect(transition(ApplicationStatus.INTERVIEW_INVITED, ApplicationStatus.INTERVIEW_PASSED)).toBe(ApplicationStatus.INTERVIEW_PASSED);
    expect(transition(ApplicationStatus.INTERVIEW_PASSED, ApplicationStatus.OFFER_SENT)).toBe(ApplicationStatus.OFFER_SENT);
    expect(transition(ApplicationStatus.OFFER_SENT, ApplicationStatus.OFFER_ACCEPTED)).toBe(ApplicationStatus.OFFER_ACCEPTED);
    expect(transition(ApplicationStatus.OFFER_SENT, ApplicationStatus.OFFER_DECLINED)).toBe(ApplicationStatus.OFFER_DECLINED);
    expect(transition(ApplicationStatus.APPLIED, ApplicationStatus.NOT_SUITABLE)).toBe(ApplicationStatus.NOT_SUITABLE);
    expect(transition(ApplicationStatus.APPLIED, ApplicationStatus.WITHDRAWN)).toBe(ApplicationStatus.WITHDRAWN);
  });

  it('should throw Error with descriptive message on invalid transition', () => {
    expect(() => transition(ApplicationStatus.APPLIED, ApplicationStatus.OFFER_ACCEPTED)).toThrow(
      'Invalid status transition: APPLIED -> OFFER_ACCEPTED',
    );
  });

  it('should throw Error on terminal state transitions', () => {
    expect(() => transition(ApplicationStatus.OFFER_ACCEPTED, ApplicationStatus.APPLIED)).toThrow();
    expect(() => transition(ApplicationStatus.OFFER_DECLINED, ApplicationStatus.APPLIED)).toThrow();
    expect(() => transition(ApplicationStatus.NOT_SUITABLE, ApplicationStatus.APPLIED)).toThrow();
    expect(() => transition(ApplicationStatus.WITHDRAWN, ApplicationStatus.APPLIED)).toThrow();
  });
});
