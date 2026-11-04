---
layout: page
title: Pixel Purge
permalink: /projects/pixelpurge/
---

## Pixel Purge!

<div class="separator"></div>

<div class="split" markdown="1">
<div markdown="1">

Small solo project in C# Unity done over a couple of weeks during a school course.

</div>
{% include figure.html src="/assets/images/home/pixelpurge/PPheader.jpg" alt="PP HeaderImage" %}
</div>

<div class="separator"></div>

### Action Stack

<div class="gallery three fit">
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot1.jpg" caption="Action Stack is present in the game." %}
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot2.jpg" caption="Main Menu." %}
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot3.jpg" caption="very bare bones options menu." %}
</div>

<details markdown="1">
<summary>MainMenu.cs</summary>

```csharp
using ActionStack;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace Game {

    public class MainMenu : ActionStack.ActionStack.ActionBehavior {

        private void Start() {
            ActionStack.ActionStack.Main.PushAction(this);
        }

        public void OnNewGame() {
            SceneManager.LoadScene("Game");
        }

        public void OnOptions() {
            //create and push OptionsMenu on main stack
            Canvas canvas = GetComponentInChildren<Canvas>();
            OptionsMenu om = OptionsMenu.Create(canvas.transform);
            ActionStack.ActionStack.Main.PushAction(om);
        }

        public void OnQuit() {
            #if UNITY_EDITOR
                UnityEditor.EditorApplication.isPlaying = false;
            #else
                Application.Quit();
            #endif
        }

        public override bool IsDone() {
            return false;
        }
    }
}
```

</details>

<details markdown="1">
<summary>OptionsMenu.cs</summary>

```csharp
using ActionStack;
using UnityEngine;

namespace Game {

    public class OptionsMenu : ActionStack.ActionStack.ActionBehavior {
        private bool m_bIsDone;

        #region Properties

        #endregion

        public override bool IsDone() {
            return m_bIsDone;
        }

        public void OnBack() {
            Debug.Log("Discard User Changes");
            m_bIsDone = true;
        }

        public void OnApply() {
            Debug.Log("Apply User Changes");
            m_bIsDone = true;
        }

        public override void OnEnd() {
            base.OnEnd();
            Destroy(gameObject);
        }

        public static OptionsMenu Create(Transform parent) {
            GameObject prefab = Resources.Load<GameObject>("Prefabs/UI/OptionsMenu/OptionsMenu");

            //safety check
            if (prefab == null) {
                Debug.LogError("Could not load OptionsMenu prefab.");
                return null;
            }

            GameObject go = Instantiate(prefab, parent);
            return go.GetComponent<OptionsMenu>();
        }
    }
}
```

</details>

### Level up menu and Death menu

<div class="gallery fit">
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot4.jpg" caption="Level up menu." %}
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot5.jpg" caption="Death menu." %}
</div>

<details markdown="1">
<summary>The upgrades</summary>

| Upgrade | Effect |
|---|---|
| Faster Shooting | Shoot cooldown × 0.8 |
| + Max health | Max health and current health + 20 |
| + Bullet Damage | Bullet damage + 1 |
| Heal | Current health + 30, capped at max health |
| + Bullet Size | Bullet size × 1.2 |

</details>

<details markdown="1">
<summary>LevelUp.cs</summary>

```csharp
using ActionStack;
using UnityEngine;
using UnityEngine.UI;
using TMPro;

namespace Game {

    public class LevelUp : ActionStack.ActionStack.ActionBehavior {
        private bool m_bIsDone;

        //buttons
        public Button btn1;
        public Button btn2;
        public Button btn3;

        public TextMeshProUGUI txt1;
        public TextMeshProUGUI txt2;
        public TextMeshProUGUI txt3;

        Player player;

        enum UpgradesType {
            shootCooldown,
            maxHealth,
            bulletDamage,
            heal,
            bulletSize
        }

        UpgradesType[] currentUpgrades = new UpgradesType[3];

        void Start() {
            // Find player
            player = FindFirstObjectByType<Player>();

            // roll upgrades
            RollUpgrades();

            // assign buttons
            btn1.onClick.AddListener(() => OnUpgradeChosen(0));
            btn2.onClick.AddListener(() => OnUpgradeChosen(1));
            btn3.onClick.AddListener(() => OnUpgradeChosen(2));
        }

        void RollUpgrades() {

            for (int i = 0; i < 3; i++) {
                // random upgrade
                currentUpgrades[i] = (UpgradesType)Random.Range(0, 5);
            }

            // update text
            txt1.text = GetUpgradeText(currentUpgrades[0]);
            txt2.text = GetUpgradeText(currentUpgrades[1]);
            txt3.text = GetUpgradeText(currentUpgrades[2]);
        }

        string GetUpgradeText(UpgradesType type) {
            switch (type) {
                case UpgradesType.shootCooldown: return "Faster Shooting";
                case UpgradesType.maxHealth: return "+ Max health";
                case UpgradesType.bulletDamage: return "+ Bullet Damage";
                case UpgradesType.heal: return "Heal";
                case UpgradesType.bulletSize: return "+ Bullet Size";
            }
            return "Upgrades";
        }

        public void OnUpgradeChosen(int index) {

            UpgradesType chosen = currentUpgrades[index];

            switch (chosen) {

                case UpgradesType.shootCooldown:
                    player.shootCooldown *= 0.8f; // faster
                    break;

                case UpgradesType.maxHealth:
                    player.maxHealth += 20;
                    player.currentHealth += 20;
                    break;

                case UpgradesType.bulletDamage:
                    player.bulletDamage += 1;
                    break;

                case UpgradesType.heal:
                    player.currentHealth += 30;
                    // max health cap
                    if (player.currentHealth > player.maxHealth) {
                        player.currentHealth = player.maxHealth;
                    }
                    break;

                case UpgradesType.bulletSize:
                    player.bulletSize *= 1.2f; // bigger (20%)
                    break;
            }

            Debug.Log("Chose upgrade: " + chosen);

            // close levelup menu
            m_bIsDone = true;
        }

        public override bool IsDone() {
            return m_bIsDone;
        }

        public override void OnEnd() {
            base.OnEnd();

            // resume game
            Time.timeScale = 1f;

            // remove menu
            Destroy(gameObject);
        }

        public static LevelUp Create(Transform parent) {
            GameObject prefab = Resources.Load<GameObject>("Prefabs/UI/LevelUpMenu/LevelUpMenu");

            // safety check
            if (prefab == null) {
                Debug.LogError("Could not load LevelUpMenu prefab.");
                return null;
            }

            GameObject go = Instantiate(prefab, parent);

            // pause game
            Time.timeScale = 0f;

            return go.GetComponent<LevelUp>();
        }
    }
}
```

</details>

<details markdown="1">
<summary>DeathMenu.cs</summary>

```csharp
using ActionStack;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace Game {
    public class DeathMenu : ActionStack.ActionStack.ActionBehavior {
        private bool m_bIsDone;

        public override bool IsDone() {
            return m_bIsDone;
        }

        public void OnRestart() {

            //unpause game
            Time.timeScale = 1f;

            //close
            m_bIsDone = true;

            //restart game
            SceneManager.LoadScene("Game");
        }

        public void OnQuit() {

            //unpause
            Time.timeScale = 1f;

            //close
            m_bIsDone = true;

            #if UNITY_EDITOR
                UnityEditor.EditorApplication.isPlaying = false;
            #else
                Application.Quit();
            #endif
        }

        public override void OnEnd() {
            base.OnEnd();

            //unpause
            Time.timeScale = 1f;

            //remove menu
            Destroy(gameObject);
        }

        public static DeathMenu Create(Transform parent) {

            GameObject prefab = Resources.Load<GameObject>("Prefabs/UI/DeathMenu/DeathMenu");

            // safety check
            if (prefab == null) {
                Debug.LogError("Could not load DeathMenu.");
                return null;
            }

            GameObject go = Instantiate(prefab, parent);

            //pause
            Time.timeScale = 0f;

            return go.GetComponent<DeathMenu>();
        }
    }
}
```

</details>

### Player and Enemy

<div class="gallery fit">
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot6.jpg" caption="Player." %}
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot8.jpg" caption="Player." %}
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot7.jpg" caption="Player." %}
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot9.jpg" caption="Enemy." %}
</div>

<details markdown="1">
<summary>Bullet.cs</summary>

```csharp
using UnityEngine;

public class Bullet : MonoBehaviour {

    public float speed = 5f;
    public float lifeTime = 20f;

    public Vector2 direction;
    public int damage = 1;

    void Start() {

        // face towards movement
        float angle = Mathf.Atan2(direction.y, direction.x) * Mathf.Rad2Deg;

        // rotate sprite
        transform.rotation = Quaternion.Euler(0, 0, angle);

        // auto delete
        Destroy(gameObject, lifeTime);
    }

    void Update() {

        // move bullet
        transform.position += (Vector3)(direction * speed * Time.deltaTime);
    }
}
```

</details>

<details markdown="1">
<summary>Enemy.cs</summary>

```csharp
using System.Collections.Generic;
using UnityEngine;

public class Enemy : MonoBehaviour {

    public float speed = 1.5f;
    public int health = 1;
    public int damageToPlayer = 10;
    public int xpValue = 10;

    public ParticleSystem damageParticlesPrefab;

    //base stats
    float baseSpeed;
    int baseHealth;
    int baseDamageToPlayer;

    // global scaling
    static float speedMultiplier = 1f;
    static float healthMultiplier = 1f;
    static float damageMultiplier = 1f;

    // active enemies
    static List<Enemy> activeEnemies = new List<Enemy>();

    Transform player;

    void Awake() {
        // set base stats
        baseSpeed = speed;
        baseHealth = health;
        baseDamageToPlayer = damageToPlayer;
    }

    void OnEnable() {
        //add enemy
        activeEnemies.Add(this);
    }

    void OnDisable() {

        // remove enemy
        activeEnemies.Remove(this);
    }

    void Start() {
        //scaled stats
        ApplyCurrentScaling();

        // find player
        GameObject playerObject = GameObject.FindGameObjectWithTag("Player");

        if (playerObject != null) {
            player = playerObject.transform;
        }
    }

    void Update() {

        // if player null
        if (player == null)
            return;

        // towards player
        Vector2 direction = ((Vector2)player.position - (Vector2)transform.position).normalized;

        // move enemy
        transform.position += (Vector3)(direction * speed * Time.deltaTime);
    }

    // ...

    public static void LevelUpEnemies() {
        // stronger enemies
        healthMultiplier *= 1.1f;
        damageMultiplier *= 1.1f;
        speedMultiplier *= 1.1f;

        // update alive enemies
        foreach (Enemy enemy in activeEnemies) {
            if (enemy != null) {
                enemy.ApplyCurrentScaling();
            }
        }

        Debug.Log("Enemies got stronger");
    }

    // ...

    void OnTriggerEnter2D(Collider2D other) {

        //hit player
        if (other.CompareTag("Player")) {

            // player script
            Player playerScript = other.GetComponent<Player>();

            //damage player
            if (playerScript != null) {
                playerScript.TakeDamage(damageToPlayer);
            }

            //destroy enemy
            Destroy(gameObject);
        }

        // hit bullet
        if (other.CompareTag("Bullet")) {

            // bullet script
            Bullet bulletScript = other.GetComponent<Bullet>();

            // damage enemy
            if (bulletScript != null) {
                TakeDamage(bulletScript.damage);
            }

            //destroy bullet
            Destroy(other.gameObject);
        }
    }
}
```

</details>

### Ability

<div class="gallery three fit">
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot10.jpg" alt="PP screenshot 10" %}
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot11.jpg" alt="PP screenshot 11" %}
{% include figure.html src="/assets/images/projects/pixelpurge/PPscreenshot12.jpg" alt="PP screenshot 12" %}
</div>

<details markdown="1">
<summary>PlayerAbilities.cs</summary>

```csharp
public class PlayerAbilities : MonoBehaviour {

    // ...

    void Start() {

        //player
        if (player == null) {
            player = GetComponent<Player>();
        }

        // key label
        if (keyText != null) {
            keyText.text = "Q";
        }

        // clear texts
        if (durationText != null) {
            durationText.text = "";
        }

        if (cooldownText != null) {
            cooldownText.text = "";
        }
    }

    void Update() {

        // use ability
        if (Input.GetKeyDown(abilityKey) && CanUseAbility()) {
            ActivateAbility();
        }

        // active timer
        if (abilityActive) {
            durationTimer -= Time.deltaTime;

            // show duration
            if (durationText != null) {
                durationText.text = Mathf.CeilToInt(durationTimer).ToString();
            }

            // active done
            if (durationTimer <= 0f) {
                EndAbility();
                StartCooldown();
            }
        }
        else {

            // clear duration
            if (durationText != null) {
                durationText.text = "";
            }
        }

        // cooldown timer
        if (abilityOnCooldown) {
            cooldownTimer -= Time.deltaTime;

            // show cooldown
            if (cooldownText != null) {
                cooldownText.text = Mathf.CeilToInt(cooldownTimer).ToString();
            }

            // cooldown done
            if (cooldownTimer <= 0f) {
                EndCooldown();
            }
        }
        else {

            // clear cooldown
            if (cooldownText != null) {
                cooldownText.text = "";
            }
        }
    }

    bool CanUseAbility() {

        // ready check
        return !abilityActive && !abilityOnCooldown;
    }

    void ActivateAbility() {

        // safety check
        if (player == null) {
            return;
        }

        // start active
        abilityActive = true;
        durationTimer = abilityDuration;

        // faster shots
        player.shootCooldownMultiplier = shootSpeedMultiplier;
    }

    void EndAbility() {

        // stop active
        abilityActive = false;
        durationTimer = 0f;

        // reset speed
        if (player != null) {
            player.shootCooldownMultiplier = 1f;
        }

        // clear text
        if (durationText != null) {
            durationText.text = "";
        }
    }

    void StartCooldown() {

        // start cooldown
        abilityOnCooldown = true;
        cooldownTimer = abilityCooldown;
    }

    void EndCooldown() {

        // stop cooldown
        abilityOnCooldown = false;
        cooldownTimer = 0f;

        // clear text
        if (cooldownText != null) {
            cooldownText.text = "";
        }
    }
}
```

</details>

-Jamie
