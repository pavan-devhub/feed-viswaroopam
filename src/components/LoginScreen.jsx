/*
 * Login page (#auth): step 1 = role, mobile, password; step 2 = the two OTPs.
 * Same markup as V4. The element ids are what the V4 engine looks for:
 * it fills the demo values (#dm_SA, #d1 …), runs the timer (#tm) and wires the buttons.
 * Demo shortcut: a demo login button goes straight to step 2, where both OTPs are
 * already filled in, so the user only presses "Verify & enter".
 */
const ROLES = [
  ['SA', 'Super Admin', 'Full control'],
  ['AD', 'Admin', 'Management, approvals'],
  ['DE', 'Data Entry Operator', 'Registration'],
];

export default function LoginScreen() {
  return (
    <div id="auth" className="auth">
      <section className="hero">
        <span className="logo">FEED</span>
        <div>
          <h1>VISWAROOPAM</h1>
          <div className="en">FEED VISWAROOPAM · Internal Operations Portal · V4</div>
        </div>
        <p>FEED internal operations web portal. For authorised FEED team members only.</p>
        <ul>
          <li>FEED MSCS Ltd · Regd. No. MSCS/CR/1295/2020 · Vijayawada</li>
          <li>
            <span className="demo">DEMO</span> &nbsp;A sample that runs only in the browser. There
            is no server and no real SMS is sent.
          </li>
        </ul>
      </section>

      <section className="pane">
        {/* Step 1: role, mobile number, password */}
        <div id="l1" className="lform">
          <div className="steps">
            <span className="on">1 Login</span>
            <span>2 OTP</span>
            <span>3 Dashboard</span>
          </div>
          <h2>Login</h2>
          <p className="sub">Select your role and enter your registered mobile number.</p>
          <fieldset>
            <legend>Role</legend>
            {ROLES.map(([value, title, note]) => (
              <label className="role" key={value}>
                <input type="radio" name="role" value={value} defaultChecked={value === 'SA'} />
                <span className="rb">
                  <span>
                    <b>{title}</b>
                    <small>{note}</small>
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
          <div>
            <label className="lab" htmlFor="lmob" style={{ display: 'block' }}>
              Mobile number
            </label>
            <div className="linp">
              <span>+91</span>
              <input
                id="lmob"
                inputMode="numeric"
                autoComplete="off"
                maxLength={10}
                placeholder="10 digits"
              />
            </div>
          </div>
          <div id="lpwb">
            <label className="lab" htmlFor="lpw" style={{ display: 'block' }}>
              Password
            </label>
            <div className="linp">
              <input
                id="lpw"
                type="password"
                autoComplete="off"
                maxLength={40}
                placeholder="Password"
                style={{ letterSpacing: 0 }}
              />
            </div>
            <div className="lhint">
              For Super Admin and Admin only. Data Entry Operators need only the two OTPs.
            </div>
          </div>
          <div className="demobox">
            <span className="demo">DEMO</span> Demo login details (fictional; tap one to go straight
            to the OTP step):
            <br />
            <button type="button" data-fill="SA">
              Super Admin <b id="dm_SA"></b>
            </button>
            <br />
            <button type="button" data-fill="AD">
              Admin <b id="dm_AD"></b>
            </button>
            <br />
            <button type="button" data-fill="DE">
              Data Entry Operator <b id="dm_DE"></b>
            </button>
          </div>
          <div className="lerr" id="le1" role="alert"></div>
          <button className="btn" type="button" id="lb1">
            Send OTP
          </button>
        </div>

        {/* Step 2: SMS OTP + email OTP */}
        <div id="l2" className="lform" hidden>
          <div className="steps">
            <span>1 Login</span>
            <span className="on">2 OTP</span>
            <span>3 Dashboard</span>
          </div>
          <h2>Enter both OTPs</h2>
          <p className="sub" id="sentto"></p>
          <div className="demobox">
            <span className="demo">DEMO</span> There is no server, so the codes are shown here and
            already filled in below:
            <br />
            SMS OTP: <b id="d1"></b> &nbsp;·&nbsp; Email OTP: <b id="d2"></b>
            <br />
            <button type="button" id="lfill">
              Fill demo codes
            </button>
          </div>
          <div>
            <label className="lab" htmlFor="o1" style={{ display: 'block' }}>
              SMS OTP
            </label>
            <div className="linp otp">
              <input
                id="o1"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="------"
              />
            </div>
            <div className="lhint">6-digit code received by SMS on the mobile.</div>
          </div>
          <div>
            <label className="lab" htmlFor="o2" style={{ display: 'block' }}>
              Email OTP
            </label>
            <div className="linp otp">
              <input
                id="o2"
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                placeholder="------"
              />
            </div>
            <div className="lhint" id="emh">
              6-digit code sent to the registered email. Entry is allowed only if both codes match.
            </div>
          </div>
          <div className="lrow">
            <span>
              Expires in: <b id="tm">05:00</b>
            </span>
            <button type="button" className="link" id="rs" disabled>
              Resend
            </button>
          </div>
          <div className="lerr" id="le2" role="alert"></div>
          <button className="btn" type="button" id="lb2">
            Verify &amp; enter
          </button>
          <button type="button" className="link" id="bk">
            ← Change number / role
          </button>
        </div>
      </section>
    </div>
  );
}
