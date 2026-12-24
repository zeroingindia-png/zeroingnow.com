# Telling us about a security problem

If you find a way to see, change or break something you shouldn't be able to on zeroingnow.com or in Boot, please tell us before you tell anyone else.

- Write to contact@zeroingnow.com with "Security" in the subject. Say what you did, what happened, and how we can see it too.
- We answer within three days, and tell you when it is fixed.
- Please don't look at other people's details, don't change or delete anything, and don't flood the service while you test.
- We will not take action against anyone who tells us in good faith and follows these points. If you'd like to be thanked by name, say so.

## How it is built

- Pages are plain files. Each one carries its own rule for what may run on it, so a script added by a stranger does nothing.
- The engine is small, has no outside packages, and only answers to the names we wrote. It never opens private network addresses.
- Sign-in tokens are kept only as fingerprints, and no internet addresses are kept. Email and phone can be read only by the engine, and are never shown to other people.
- `boot-src/tests/test_security.mjs` and `boot-src/tests/test_page_rules.py` attack a private copy of Boot in every run. A change that lets one through does not go out.
